<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman Penyesuaian stok. Tahap 11B: hanya kerangka; pilihan produk dari
 * `/api/v1/inventaris/opsi` dan simpan lewat `POST /api/v1/koreksi-stok`
 * (Api\Inventory\StockAdjustmentController). Produk terpilih dari `?produk=`.
 */
class StockAdjustmentController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('inventaris/koreksi-stok/create');
    }
}
