<?php

namespace App\Http\Controllers\Api\Inventory;

use App\Actions\Activity\LogActivity;
use App\Actions\Inventory\AdjustStock;
use App\Enums\StockMovementType;
use App\Exceptions\StockException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\StockAdjustmentRequest;
use App\Models\Product;
use App\Models\ProductUnit;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

/**
 * Penyesuaian stok lewat REST API (Tahap 11B, admin): saldo awal, koreksi
 * tambah, atau koreksi kurang. Isinya dipindah apa adanya dari controller web
 * lama; stok tetap hanya lewat AdjustStock (ledger hanya-tambah, tidak minus).
 */
class StockAdjustmentController extends Controller
{
    public function store(StockAdjustmentRequest $request, AdjustStock $adjustStock, LogActivity $log): JsonResponse
    {
        $data = $request->validated();

        $product = Product::findOrFail($request->integer('product_id'));
        $unit = ProductUnit::findOrFail($request->integer('product_unit_id'));

        $type = $data['kind'] === 'opening' ? StockMovementType::Opening : StockMovementType::Adjustment;
        $qty = $data['kind'] === 'decrease' ? -$data['qty'] : $data['qty'];

        try {
            $movement = $adjustStock->handle(
                $product,
                $type,
                $unit,
                $qty,
                $request->user()->id,
                note: $data['note'] ?? null,
                costTotal: $type === StockMovementType::Opening ? ($data['cost_total'] ?? null) : null,
            );
        } catch (StockException $e) {
            throw ValidationException::withMessages(['qty' => $e->getMessage()]);
        }

        if ($type === StockMovementType::Adjustment) {
            $log->handle('stock.adjusted', $product, [
                'qty' => $movement->qty,
                'balance_after' => $movement->balance_after,
                'note' => $movement->note,
            ], $request->user()->id);
        }

        return response()->json([
            'message' => 'Stok dicatat.',
            'data' => [
                'id' => $movement->id,
                'product_id' => $product->id,
                'type' => $movement->type->value,
                'qty' => $movement->qty,
                'balance_after' => $movement->balance_after,
            ],
        ], 201);
    }
}
