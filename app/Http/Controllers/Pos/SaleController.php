<?php

namespace App\Http\Controllers\Pos;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\Sale;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman riwayat transaksi dan struk. Tahap 11C: hanya kerangka; riwayat dari
 * `GET /api/v1/penjualan` (periode dari query alamat), struk dari
 * `GET /api/v1/penjualan/{id}`, dan pembatalan lewat `POST /api/v1/penjualan/{id}/batal`.
 * Checkout lewat `POST /api/v1/penjualan` sejak Tahap 10.
 */
class SaleController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('kasir/riwayat');
    }

    /** Penjaga halaman tetap: kasir hanya struknya sendiri, admin semua. */
    public function receipt(Request $request, Sale $sale): Response
    {
        abort_unless(
            $sale->created_by === $request->user()->id || $request->user()->hasRole(Role::Admin->value),
            403,
        );

        return Inertia::render('kasir/struk', ['saleId' => $sale->id]);
    }
}
