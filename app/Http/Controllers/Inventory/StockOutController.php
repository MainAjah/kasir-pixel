<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Tab "Stok Keluar" di halaman Inventaris (Tahap 5E-2, admin). Tahap 11B: hanya
 * kerangka; daftar dari `GET /api/v1/stok-keluar` (Api\Inventory\StockOutController).
 */
class StockOutController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('inventaris/stok-keluar');
    }
}
