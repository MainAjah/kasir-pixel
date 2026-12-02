<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman Hak akses (Tahap 6B, admin). Tahap 11E: hanya kerangka; peran, peta akses,
 * pengguna, dan ganti peran lewat `/api/v1/hak-akses...` (Api\Admin\AccessController).
 */
class AccessController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('hak-akses/index');
    }
}
