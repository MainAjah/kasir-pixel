<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman kategori. Tahap 11B: hanya kerangka; data lewat REST API
 * (`/api/v1/kategori`, lihat Api\Inventory\CategoryController).
 */
class CategoryController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('inventaris/kategori/index');
    }
}
