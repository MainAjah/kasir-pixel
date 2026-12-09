<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman Daftar Barang dan formulir produk.
 *
 * Tahap 11B: hanya kerangka halaman. Datanya dibaca dan disimpan halaman lewat
 * REST API (`/api/v1/inventaris/produk`, lihat Api\Inventory\ProductController),
 * dengan pencarian dari query string alamat halaman ini.
 */
class ProductController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('inventaris/produk/index');
    }

    public function create(): Response
    {
        return Inertia::render('inventaris/produk/form', ['productId' => null]);
    }

    public function edit(Product $product): Response
    {
        return Inertia::render('inventaris/produk/form', ['productId' => $product->id]);
    }
}
