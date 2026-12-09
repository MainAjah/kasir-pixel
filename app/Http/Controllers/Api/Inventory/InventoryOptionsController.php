<?php

namespace App\Http\Controllers\Api\Inventory;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Inventory\ProductOptions;
use App\Models\Category;
use App\Models\Supplier;
use Illuminate\Http\JsonResponse;

/**
 * Pilihan untuk formulir inventaris lewat REST API (Tahap 11B, admin): kategori
 * (form produk), produk aktif beserta satuannya, dan supplier aktif (form Barang
 * masuk dan Penyesuaian stok).
 */
class InventoryOptionsController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'data' => [
                'categories' => Category::orderBy('name')->get(['id', 'name']),
                'products' => ProductOptions::all(),
                // Tahap 6B: hanya supplier aktif yang bisa dipilih.
                'suppliers' => Supplier::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
            ],
        ]);
    }
}
