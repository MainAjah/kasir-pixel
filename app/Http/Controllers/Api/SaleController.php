<?php

namespace App\Http\Controllers\Api;

use App\Actions\Pos\CompleteSale;
use App\Actions\Pos\VoidSale;
use App\Enums\Role;
use App\Events\SaleVoided;
use App\Exceptions\PosException;
use App\Exceptions\StockException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Pos\CompleteSaleRequest;
use App\Http\Requests\Pos\VoidSaleRequest;
use App\Models\Sale;
use App\Support\ReportPeriod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * Checkout lewat REST API (Tahap 10), dipakai layar kasir dan klien lain.
 *
 * All-or-nothing: CompleteSale berjalan dalam satu transaksi database. Bila satu barang
 * gagal (misalnya stok barang ke-4 sudah habis dibeli lewat jalur lain), seluruh
 * keranjang di-rollback dan jawabannya 409 dengan barang yang gagal.
 *
 * Tahap 11C: riwayat penjualan dan pembatalan (admin) juga lewat sini; isinya
 * dipindah apa adanya dari controller web lama. Aturan pembatalan tetap di VoidSale.
 */
class SaleController extends Controller
{
    /** Tab periode di riwayat (Tahap 5E-1); selain "semua" memakai ReportPeriod (zona tampilan). */
    private const PERIODS = ['semua', 'hari-ini', '7-hari', 'bulan-ini'];

    /**
     * Riwayat penjualan. Kasir: miliknya sendiri. Admin: semua penjualan di shift yang masih
     * terbuka (tempat membatalkan; shift yang sudah tutup tidak bisa dibatalkan). Bisa disaring
     * menurut tanggal penjualan: hari ini, 7 hari, atau bulan ini. Periode lain = semua.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $isAdmin = $user->hasRole(Role::Admin->value);
        $tz = config('app.display_timezone');
        $period = in_array($request->query('periode'), self::PERIODS, true) ? $request->query('periode') : 'semua';

        $sales = Sale::query()
            ->with(['cashier:id,name', 'cashShift:id,closed_at', 'void:id,sale_id,reason'])
            ->withCount('items')
            ->when($isAdmin,
                fn ($q) => $q->whereHas('cashShift', fn ($s) => $s->whereNull('closed_at')),
                fn ($q) => $q->where('created_by', $user->id))
            ->when($period !== 'semua',
                fn ($q) => $q->whereBetween('created_at', ReportPeriod::make($period)->utcRange()))
            ->orderByDesc('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Sale $s) => [
                'id' => $s->id,
                'number' => $s->number,
                'created_at' => $s->created_at->timezone($tz)->format('Y-m-d H:i:s'),
                'total' => $s->total,
                'items_count' => $s->items_count,
                'cashier' => $s->cashier?->name,
                'is_voided' => $s->void !== null,
                'void_reason' => $s->void?->reason,
                'can_void' => $isAdmin && $s->void === null && $s->cashShift->closed_at === null,
            ]);

        return response()->json($sales->toArray() + [
            'scope' => $isAdmin ? 'admin' : 'kasir',
            'period' => $period,
        ]);
    }

    public function store(CompleteSaleRequest $request, CompleteSale $action): JsonResponse
    {
        $data = $request->validated();

        try {
            $sale = $action->handle($request->user(), $data['items'], $data['tendered'], $data['member_id'] ?? null);
        } catch (StockException $e) {
            if (! $e->isInsufficient()) {
                return response()->json(['message' => $e->getMessage(), 'rolled_back' => true], 422);
            }

            return response()->json([
                'message' => $e->getMessage(),
                'rolled_back' => true,
                'failed_item' => [
                    'product_id' => $e->productId,
                    'product_name' => $e->productName,
                    'available' => $e->available,
                    'requested' => $e->requested,
                ],
            ], 409);
        } catch (PosException $e) {
            return response()->json(['message' => $e->getMessage(), 'rolled_back' => true], 422);
        }

        return response()->json(['data' => $this->present($sale)], 201);
    }

    /** Detail nota. Aturan sama dengan halaman struk: kasir miliknya sendiri, admin semua. */
    public function show(Request $request, Sale $sale): JsonResponse
    {
        abort_unless(
            $sale->created_by === $request->user()->id || $request->user()->hasRole(Role::Admin->value),
            403,
        );

        return response()->json(['data' => $this->present($sale)]);
    }

    /**
     * Batalkan penjualan (admin, dijaga rute). Aturan tetap di VoidSale: alasan wajib,
     * shift masih terbuka, belum pernah dibatalkan, stok dibalik lewat ledger.
     *
     * Peristiwa "batal" dipancarkan server, hanya setelah VoidSale berhasil:
     * - event Laravel SaleVoided (di dalam VoidSale, ShouldDispatchAfterCommit) untuk
     *   pendengar di server dan Reverb nanti (Tahap 8);
     * - `store_event` di jawaban ini untuk diorama di browser yang membatalkan, sama
     *   seperti flash `store_event` rute web lama. Browser hanya meneruskannya ke
     *   pemancar lokalnya; layar lain menerimanya lewat polling Beranda.
     */
    public function void(VoidSaleRequest $request, Sale $sale, VoidSale $action): JsonResponse
    {
        try {
            $action->handle($sale, $request->user(), $request->validated('reason'));
        } catch (PosException|StockException $e) {
            throw ValidationException::withMessages(['reason' => $e->getMessage()]);
        }

        return response()->json([
            'message' => "Penjualan {$sale->number} dibatalkan.",
            'data' => ['id' => $sale->id, 'number' => $sale->number, 'total' => $sale->total],
            'store_event' => [
                'name' => SaleVoided::name(),
                'detail' => ['number' => $sale->number, 'total' => $sale->total],
            ],
        ]);
    }

    /** @return array<string, mixed> */
    private function present(Sale $sale): array
    {
        $sale->loadMissing(['items', 'payments', 'cashier:id,name', 'void', 'member:id,member_number,name']);
        $payment = $sale->payments->first();

        return [
            'id' => $sale->id,
            'number' => $sale->number,
            'created_at' => $sale->created_at->timezone(config('app.display_timezone'))->format('Y-m-d H:i:s'),
            'cashier' => $sale->cashier?->name,
            'total' => $sale->total,
            'tendered' => $payment?->tendered,
            'change' => $payment?->change,
            'method' => $payment?->method->value,
            // Tahap 11C: dipakai halaman struk (tambahan, kunci lama tetap).
            'method_label' => $payment?->method->label(),
            'member' => $sale->member ? ['number' => $sale->member->member_number, 'name' => $sale->member->name] : null,
            'is_voided' => $sale->void !== null,
            'void_reason' => $sale->void?->reason,
            'items' => $sale->items->map(fn ($i) => [
                'product_id' => $i->product_id,
                'product_unit_id' => $i->product_unit_id,
                'name' => $i->product_name,
                'unit' => $i->unit_name,
                'qty' => $i->qty,
                'unit_price' => $i->unit_price,
                'line_total' => $i->line_total,
            ])->values(),
            'receipt_url' => route('pos.sales.receipt', $sale),
        ];
    }
}
