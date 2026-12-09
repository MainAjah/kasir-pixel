<?php

namespace App\Http\Controllers\Pos;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;

/**
 * Alamat layar kasir. Sejak 7 Des 2026 halaman kasir sendiri dihapus dan layar
 * jual ada di Beranda (keputusan pemilik), jadi /kasir mengarah ke Beranda.
 * Penjaga peran rute tetap sama; data kasir tetap dari `GET /api/v1/kasir`
 * (Api\Pos\PosController).
 */
class PosController extends Controller
{
    public function index(): RedirectResponse
    {
        return to_route('dashboard');
    }
}
