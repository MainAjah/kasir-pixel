<?php

namespace App\Http\Controllers\Api;

use App\Actions\Pos\SimulateSale;
use App\Exceptions\PosException;
use App\Exceptions\StockException;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

/**
 * Tombol "Simulasi pesanan" di diorama lab lewat REST API (Tahap 11C, hanya
 * admin): satu penjualan acak sungguhan lewat SimulateSale → CompleteSale.
 * Jawabannya membawa isi pesanan supaya diorama di browser bisa memutarnya.
 */
class SimulateSaleController extends Controller
{
    public function store(SimulateSale $action): JsonResponse
    {
        try {
            $sale = $action->handle();
        } catch (PosException|StockException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        $sale->loadMissing('items');

        return response()->json([
            'message' => "Pesanan simulasi {$sale->number} selesai.",
            'data' => [
                'id' => $sale->id,
                'number' => $sale->number,
                'total' => $sale->total,
                'items' => $sale->items->map(fn ($i) => ['name' => $i->product_name, 'unit' => $i->unit_name, 'qty' => $i->qty])->values(),
            ],
        ], 201);
    }
}
