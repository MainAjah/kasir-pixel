<?php

namespace App\Http\Controllers\Api\Inventory;

use App\Actions\Inventory\InventoryStats;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

/**
 * Kartu angka di kepala halaman Inventaris lewat REST API (Tahap 11B, kasir dan
 * admin): produk aktif, stok tersedia, stok menipis, stok habis. Hanya membaca ledger.
 */
class InventorySummaryController extends Controller
{
    public function __invoke(InventoryStats $stats): JsonResponse
    {
        return response()->json(['data' => $stats->handle()]);
    }
}
