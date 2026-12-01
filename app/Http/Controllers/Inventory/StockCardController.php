<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman Kartu stok. Tahap 11B: hanya kerangka; mutasinya dibaca dari
 * `GET /api/v1/produk/{id}/mutasi` (Api\StockMovementController).
 */
class StockCardController extends Controller
{
    public function show(Product $product): Response
    {
        return Inertia::render('inventaris/produk/kartu-stok', ['productId' => $product->id]);
    }
}
