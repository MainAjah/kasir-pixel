<?php

namespace App\Http\Controllers\Api;

use App\Actions\Pos\SimulateSale;
use App\Events\SaleCompleted;
use App\Exceptions\PosException;
use App\Exceptions\StockException;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

/**
 * Tombol "Simulasi pesanan" lewat REST API (Tahap 11C, hanya admin; sejak
 * Tahap HD-2D B6 tombolnya di panel Penjualan terakhir di Beranda): satu
 * penjualan acak sungguhan lewat SimulateSale → CompleteSale. Jawabannya
 * membawa isi pesanan (nomor dan barang) untuk pesan hasil di Beranda.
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
        $items = $sale->items->map(fn ($i) => ['name' => $i->product_name, 'unit' => $i->unit_name, 'qty' => $i->qty])->values();

        return response()->json([
            'message' => "Pesanan simulasi {$sale->number} selesai.",
            'data' => [
                'id' => $sale->id,
                'number' => $sale->number,
                'total' => $sale->total,
                'items' => $items,
            ],
            // Sama dengan flash `store_event` rute web lama: peristiwa disusun server,
            // browser lab hanya meneruskannya ke diorama.
            'store_event' => [
                'name' => SaleCompleted::name(),
                'detail' => ['number' => $sale->number, 'total' => $sale->total, 'items' => $items],
            ],
        ], 201);
    }
}
