<?php

namespace App\Http\Controllers\Pos;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman layar kasir. Tahap 11C: hanya kerangka; shift aktif, kasir, dan katalog
 * dibaca halaman dari `GET /api/v1/kasir` (Api\Pos\PosController).
 */
class PosController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('kasir/index');
    }
}
