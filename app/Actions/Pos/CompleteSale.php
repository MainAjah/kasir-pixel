<?php

namespace App\Actions\Pos;

use App\Actions\Inventory\AdjustStock;
use App\Enums\PaymentMethod;
use App\Enums\StockMovementType;
use App\Events\SaleCompleted;
use App\Exceptions\PosException;
use App\Exceptions\StockException;
use App\Models\CashShift;
use App\Models\Product;
use App\Models\ProductUnit;
use App\Models\Sale;
use App\Models\User;
use App\Support\StoreTime;
use Illuminate\Support\Facades\DB;

/**
 * Selesaikan penjualan tunai dalam satu transaksi database (docs/skema.md K1-K3).
 *
 * Browser hanya mengirim satuan dan jumlah; harga selalu dibaca dari server (PriceCart).
 * Stok kurang (StockException dari AdjustStock) membatalkan seluruh penjualan:
 * all-or-nothing, tidak ada nota, baris, pembayaran, atau mutasi yang tersisa.
 *
 * Tahap 10: semua produk di keranjang dikunci sekaligus menurut urutan id sebelum
 * apa pun ditulis, supaya dua checkout bersamaan dengan urutan barang berbeda tidak
 * saling mengunci (deadlock). Bila database tetap melaporkan deadlock, transaksi
 * diulang (paling banyak 3 kali); percobaan yang gagal sudah di-rollback seluruhnya.
 *
 * Tahap T: setelah dikunci, stok SEMUA barang diperiksa sekaligus sebelum menulis
 * (kebutuhan satu produk dari beberapa satuan dijumlah dalam satuan dasar), sehingga
 * penolakan menyebut setiap barang yang gagal. AdjustStock tetap penjaga terakhir.
 * Produk yang dihapus admin saat sudah ada di keranjang ikut ditolak dengan cara
 * yang sama (ensureNotDeleted, 16 Des 2026).
 */
class CompleteSale
{
    /** Berapa kali transaksi dicoba bila database melaporkan deadlock. */
    private const ATTEMPTS = 3;

    public function __construct(
        private AdjustStock $adjustStock,
        private PriceCart $priceCart,
    ) {}

    /**
     * @param  array<int, array{product_unit_id: int|string, qty: int|string}>  $items
     */
    public function handle(User $cashier, array $items, int $tendered): Sale
    {
        $lines = $this->priceCart->lines($items);

        return DB::transaction(function () use ($cashier, $lines, $tendered) {
            // Kunci baris shift: tidak bisa bersamaan dengan penutupan shift.
            $shift = CashShift::where('user_id', $cashier->id)->whereNull('closed_at')->lockForUpdate()->first();

            if ($shift === null) {
                throw PosException::invalid('Buka shift dulu sebelum menjual.');
            }

            $this->lockProducts(array_keys($lines));
            $this->ensureNotDeleted($lines);

            ['lines' => $prepared, 'total' => $total] = $this->priceCart->price($lines);

            if ($tendered < $total) {
                throw PosException::invalid('Uang diterima kurang dari total belanja.');
            }

            $this->ensureStock($prepared);

            $sale = Sale::create([
                'number' => $this->nextNumber(),
                'cash_shift_id' => $shift->id,
                'total' => $total,
                'created_by' => $cashier->id,
            ]);

            $eventItems = [];

            foreach ($prepared as $p) {
                $item = $sale->items()->create([
                    'product_id' => $p['product']->id,
                    'product_unit_id' => $p['unit']->id,
                    'product_name' => $p['product']->name,
                    'unit_name' => $p['unit']->name,
                    'conversion' => $p['unit']->conversion,
                    'qty' => $p['qty'],
                    'base_qty' => $p['qty'] * $p['unit']->conversion,
                    'unit_price' => $p['unit']->sell_price,
                    'line_total' => $p['lineTotal'],
                ]);

                $this->adjustStock->handle(
                    $p['product'],
                    StockMovementType::Sale,
                    $p['unit'],
                    -$p['qty'],
                    $cashier->id,
                    saleItemId: $item->id,
                );

                $eventItems[] = ['name' => $item->product_name, 'unit' => $item->unit_name, 'qty' => $item->qty];
            }

            $sale->payments()->create([
                'method' => PaymentMethod::Cash,
                'amount' => $total,
                'tendered' => $tendered,
                'change' => $tendered - $total,
            ]);

            SaleCompleted::dispatch($sale->id, $sale->number, $total, $eventItems, $cashier->id, $cashier->name);

            return $sale->load(['items', 'payments']);
        }, self::ATTEMPTS);
    }

    /**
     * Kunci semua produk keranjang sekaligus, selalu menurut urutan id. Setiap checkout
     * meminta kunci dalam urutan yang sama, jadi tidak ada dua transaksi yang saling
     * menunggu kunci milik yang lain. AdjustStock mengunci ulang produk yang sama di
     * transaksi ini; kunci itu sudah dipegang sehingga tidak menunggu.
     *
     * @param  list<int>  $unitIds
     */
    private function lockProducts(array $unitIds): void
    {
        $productIds = ProductUnit::whereIn('id', $unitIds)->pluck('product_id')->unique()->sort()->values();

        Product::whereIn('id', $productIds)->orderBy('id')->lockForUpdate()->get(['id']);
    }

    /**
     * Produk yang dihapus admin (hapus lunak, 16 Des 2026) saat sudah ada di keranjang
     * diperlakukan sebagai barang gagal: 409 dengan `failed_items` (tersedia 0), sama
     * dengan stok kurang, sehingga kasir tahu barang mana yang harus dikeluarkan.
     * Dibaca berkunci (versi terbaru, bukan foto data REPEATABLE READ) setelah
     * lockProducts, jadi hapus yang baru saja di-commit pasti terlihat. Satuan yang
     * dihapus dari produk yang masih ada, atau satuan tak dikenal, tetap dijawab
     * PriceCart (422).
     *
     * @param  array<int, int>  $lines  product_unit_id => qty
     */
    private function ensureNotDeleted(array $lines): void
    {
        $units = ProductUnit::withTrashed()->whereIn('id', array_keys($lines))->sharedLock()->get()->keyBy('id');
        $deleted = Product::onlyTrashed()
            ->whereIn('id', $units->pluck('product_id')->unique()->all())
            ->sharedLock()
            ->get()
            ->keyBy('id');

        /** @var array<int, array{product_id: int, product_name: string, available: int, requested: int}> $failed */
        $failed = [];

        foreach ($lines as $unitId => $qty) {
            $unit = $units->get($unitId);
            $product = $unit === null ? null : $deleted->get($unit->product_id);

            if ($unit === null || $product === null) {
                continue;
            }

            $failed[$product->id] ??= ['product_id' => $product->id, 'product_name' => $product->name, 'available' => 0, 'requested' => 0];
            $failed[$product->id]['requested'] += $qty * $unit->conversion;
        }

        if ($failed !== []) {
            throw StockException::insufficientItems(array_values($failed));
        }
    }

    /**
     * Periksa stok semua produk keranjang sekaligus (dipanggil setelah lockProducts).
     * Kebutuhan dijumlah per produk dalam satuan dasar; saldo dibaca berkunci lewat
     * AdjustStock::balance(). Bila ada yang kurang, satu StockException memuat semua
     * barang yang gagal (urutan keranjang) dan belum ada yang ditulis.
     *
     * @param  list<array{unit: ProductUnit, product: Product, qty: int, lineTotal: int}>  $prepared
     */
    private function ensureStock(array $prepared): void
    {
        /** @var array<int, array{name: string, qty: int}> $needed */
        $needed = [];

        foreach ($prepared as $p) {
            $id = $p['product']->id;
            $needed[$id] ??= ['name' => $p['product']->name, 'qty' => 0];
            $needed[$id]['qty'] += $p['qty'] * $p['unit']->conversion;
        }

        $failed = [];

        foreach ($needed as $id => $n) {
            $available = $this->adjustStock->balance($id);

            if ($available < $n['qty']) {
                $failed[] = ['product_id' => $id, 'product_name' => $n['name'], 'available' => $available, 'requested' => $n['qty']];
            }
        }

        if ($failed !== []) {
            throw StockException::insufficientItems($failed);
        }
    }

    /** Nomor INV-yyyymmdd-nnnn: urut per hari (tanggal toko WITA, StoreTime), dihitung di dalam transaksi. */
    private function nextNumber(): string
    {
        $prefix = 'INV-'.StoreTime::dateCode().'-';

        $last = Sale::where('number', 'like', $prefix.'%')
            ->orderByDesc('number')
            ->lockForUpdate()
            ->value('number');

        $next = $last === null ? 1 : ((int) substr($last, strlen($prefix))) + 1;

        return $prefix.str_pad((string) $next, 4, '0', STR_PAD_LEFT);
    }
}
