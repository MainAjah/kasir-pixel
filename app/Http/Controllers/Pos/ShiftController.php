<?php

namespace App\Http\Controllers\Pos;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\CashShift;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman tutup shift dan hasil shift. Tahap 11C: hanya kerangka; ringkasan,
 * tutup, dan hasil lewat `/api/v1/kasir/shift/...` (Api\Pos\ShiftController).
 * Penjaga halaman tetap: tanpa shift aktif kembali ke kasir, dan hasil shift
 * hanya untuk pemiliknya dan admin.
 */
class ShiftController extends Controller
{
    public function closing(Request $request): Response|RedirectResponse
    {
        if (CashShift::activeFor($request->user()) === null) {
            return to_route('pos.index');
        }

        return Inertia::render('kasir/tutup-shift');
    }

    public function show(Request $request, CashShift $shift): Response
    {
        abort_unless(
            $shift->user_id === $request->user()->id || $request->user()->hasRole(Role::Admin->value),
            403,
        );

        return Inertia::render('kasir/shift', ['shiftId' => $shift->id]);
    }
}
