<?php

namespace App\Http\Controllers\Api\Inventory;

use App\Actions\Inventory\ReceiveStock;
use App\Exceptions\StockException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\StockReceiptRequest;
use App\Models\StockEntry;
use App\Models\StockMovement;
use Carbon\Carbon;
use DateTimeInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

/**
 * Barang masuk (penerimaan barang) lewat REST API (Tahap 11B, admin). Stok tetap
 * hanya lewat ReceiveStock → AdjustStock (ledger hanya-tambah). Waktu tampil dan
 * diisi dalam zona tampilan (WIB), disimpan dalam UTC.
 */
class StockReceiptController extends Controller
{
    public function index(): JsonResponse
    {
        $entries = StockEntry::query()
            ->withCount('movements')
            ->with('creator:id,name')
            ->orderByDesc('id')
            ->paginate(20)
            ->through(fn (StockEntry $e) => [
                'id' => $e->id,
                'number' => $e->number,
                'supplier_name' => $e->supplier_name,
                'from_master' => $e->supplier_id !== null,
                'note' => $e->note,
                'occurred_at' => $this->time($e->occurred_at),
                'lines' => $e->movements_count,
                'by' => $e->creator?->name,
            ]);

        return response()->json($entries);
    }

    /** Detail penerimaan: pemasok, tanggal, dan daftar barang yang diterima (mutasi ledger dokumen ini). */
    public function show(StockEntry $stockEntry): JsonResponse
    {
        $stockEntry->load([
            'supplier:id,name,contact,address,deleted_at',
            'creator:id,name',
            'movements' => fn ($q) => $q->orderBy('id'),
            'movements.product:id,sku,name,image_path,deleted_at',
            'movements.product.baseUnit:id,product_id,name',
            'movements.inputUnit:id,name,conversion',
        ]);

        $lines = $stockEntry->movements->map(fn (StockMovement $m) => [
            'id' => $m->id,
            'product_id' => $m->product_id,
            'product' => $m->product?->name,
            'sku' => $m->product?->sku,
            'image_url' => $m->product?->imageUrl(),
            'input_qty' => $m->input_qty,
            'input_unit' => $m->inputUnit?->name,
            'conversion' => $m->inputUnit?->conversion,
            'qty' => $m->qty,
            'base_unit' => $m->product?->baseUnit?->name,
            'cost_total' => $m->cost_total,
        ])->values();

        return response()->json([
            'data' => [
                'id' => $stockEntry->id,
                'number' => $stockEntry->number,
                'occurred_at' => $this->time($stockEntry->occurred_at),
                'supplier_name' => $stockEntry->supplier_name,
                'supplier' => $stockEntry->supplier ? [
                    'name' => $stockEntry->supplier->name,
                    'contact' => $stockEntry->supplier->contact,
                    'address' => $stockEntry->supplier->address,
                ] : null,
                'note' => $stockEntry->note,
                'by' => $stockEntry->creator?->name,
                'lines' => $lines,
                // Nilai hanya dari baris yang harga belinya diisi.
                'total_cost' => (int) $stockEntry->movements->sum('cost_total'),
                'has_missing_cost' => $stockEntry->movements->contains(fn (StockMovement $m) => $m->cost_total === null),
            ],
        ]);
    }

    public function store(StockReceiptRequest $request, ReceiveStock $action): JsonResponse
    {
        $data = $request->validated();

        try {
            $entry = $action->handle(
                $request->user()->id,
                $data['lines'],
                $data['supplier_name'] ?? null,
                $data['note'] ?? null,
                isset($data['occurred_at']) ? Carbon::parse($data['occurred_at'], config('app.display_timezone')) : null,
                isset($data['supplier_id']) ? (int) $data['supplier_id'] : null,
            );
        } catch (StockException $e) {
            // Seluruh penerimaan batal (satu transaksi); pesan tampil di daftar barang form.
            throw ValidationException::withMessages(['lines' => $e->getMessage()]);
        }

        return response()->json([
            'message' => 'Penerimaan barang dicatat.',
            'data' => ['id' => $entry->id, 'number' => $entry->number],
        ], 201);
    }

    private function time(DateTimeInterface $at): string
    {
        return Carbon::instance($at)->timezone(config('app.display_timezone'))->format('Y-m-d H:i:s');
    }
}
