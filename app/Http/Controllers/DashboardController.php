<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

/**
 * Beranda (Tahap 5D-1): diorama layar penuh dan kartu "Hari Ini". Semua peran,
 * hanya membaca. Tahap 11C: hanya kerangka; data awal, polling, dan pos dibaca
 * halaman dari `/api/v1/beranda...` (Api\DashboardController).
 */
class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('dashboard');
    }
}
