<?php

namespace App\Actions\Inventory;

use App\Actions\Activity\LogActivity;
use App\Models\Product;
use App\Models\SaleItem;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Hapus produk (keputusan pemilik 16 Des 2026): hapus lunak, boleh walau stoknya
 * belum 0. Ledger stok, baris nota, dan penerimaan lama tidak diubah; semuanya
 * membaca produk terhapus lewat withTrashed(). Satuannya ikut dihapus lunak dan
 * barcodenya dikosongkan supaya bisa dipakai produk lain (pola SaveProduct). SKU
 * tetap terpakai dan tidak dipakai ulang.
 *
 * Ditolak selama produk ada di penjualan yang belum dibatalkan pada shift yang
 * masih buka, karena penjualan itu masih boleh di-void dan void butuh produknya
 * (AdjustStock::reverse). Setelah shift ditutup, produk boleh dihapus.
 */
class DeleteProduct
{
    public function __construct(private LogActivity $logActivity) {}

    public function handle(Product $product, int $userId): void
    {
        DB::transaction(function () use ($product, $userId) {
            // Kunci produk lebih dulu (pembacaan berkunci, tanpa snapshot). Checkout yang
            // sedang menjual produk ini memegang kunci yang sama sampai komit, jadi
            // pemeriksaan di bawah pasti melihat penjualannya.
            $locked = Product::whereKey($product->id)->lockForUpdate()->firstOrFail();

            if ($this->inOpenShiftSale($locked->id)) {
                throw ValidationException::withMessages([
                    'product' => "Produk {$locked->name} ada di penjualan shift kasir yang masih buka. Hapus setelah shift ditutup.",
                ]);
            }

            $stock = $locked->currentStock();
            $barcodes = $locked->units()->whereNotNull('barcode')->pluck('barcode')->all();

            foreach ($locked->units as $unit) {
                $unit->forceFill(['barcode' => null])->save();
                $unit->delete();
            }

            $locked->delete();

            $this->logActivity->handle('product.deleted', $locked, [
                'sku' => $locked->sku,
                'name' => $locked->name,
                'stock' => $stock,
                'barcodes' => $barcodes,
            ], $userId);
        });
    }

    /** Ada penjualan produk ini yang belum dibatalkan pada shift yang masih buka? */
    private function inOpenShiftSale(int $productId): bool
    {
        return SaleItem::where('product_id', $productId)
            ->whereHas('sale', fn ($sale) => $sale
                ->whereDoesntHave('void')
                ->whereHas('cashShift', fn ($shift) => $shift->whereNull('closed_at')))
            ->exists();
    }
}
