<?php

namespace App\Http\Controllers\Api\Inventory;

use App\Enums\StockMovementType;
use App\Http\Controllers\Controller;
use App\Models\StockMovement;
use Illuminate\Http\JsonResponse;

/**
 * Stok Keluar lewat REST API (Tahap 11B, admin): mutasi ledger yang mengurangi
 * stok (penjualan dan koreksi minus), terbaru di atas. Hanya membaca.
 */
class StockOutController extends Controller
{
    public function index(): JsonResponse
    {
        $reversedIds = StockMovement::query()
            ->whereNotNull('reverses_movement_id')
            ->pluck('reverses_movement_id')
            ->all();

        $movements = StockMovement::query()
            ->where('qty', '<', 0)
            ->whereIn('type', [StockMovementType::Sale, StockMovementType::Adjustment])
            ->with([
                'product:id,sku,name,image_path,deleted_at',
                'product.baseUnit:id,product_id,name',
                'inputUnit:id,name',
                'saleItem:id,sale_id',
                'saleItem.sale:id,number',
                'creator:id,name',
            ])
            ->orderByDesc('id')
            ->paginate(20)
            ->through(fn (StockMovement $m) => [
                'id' => $m->id,
                'occurred_at' => $m->occurred_at->timezone(config('app.display_timezone'))->format('Y-m-d H:i:s'),
                'type' => $m->type->value,
                'type_label' => $m->type->label(),
                'product_id' => $m->product_id,
                'product' => $m->product?->name,
                'sku' => $m->product?->sku,
                'image_url' => $m->product?->imageUrl(),
                'qty' => $m->qty,
                'base_unit' => $m->product?->baseUnit?->name,
                'input_qty' => $m->input_qty,
                'input_unit' => $m->inputUnit?->name,
                'document' => $m->saleItem?->sale?->number,
                'note' => $m->note,
                'by' => $m->creator?->name,
                'is_reversed' => in_array($m->id, $reversedIds, true),
            ]);

        return response()->json($movements);
    }
}
