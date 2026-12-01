<?php

use App\Http\Controllers\Pos\PosController;
use App\Http\Controllers\Pos\SaleController;
use App\Http\Controllers\Pos\ShiftController;
use Illuminate\Support\Facades\Route;

/*
| Tahap 11C: rute di sini hanya kerangka halaman (GET). Data layar kasir, shift,
| pencarian, riwayat, pembatalan, dan relai peristiwa lewat REST API /api/v1
| (routes/api.php) dengan penjaga peran yang sama.
*/

// Kasir (Tahap 3): peran kasir dan admin.
Route::middleware(['auth', 'role:kasir|admin'])->prefix('kasir')->group(function () {
    Route::get('/', [PosController::class, 'index'])->name('pos.index');

    Route::get('shift/tutup', [ShiftController::class, 'closing'])->name('pos.shift.closing');
    Route::get('shift/{shift}', [ShiftController::class, 'show'])->name('pos.shift.show');

    Route::get('penjualan', [SaleController::class, 'index'])->name('pos.sales.index');
    Route::get('penjualan/{sale}/struk', [SaleController::class, 'receipt'])->name('pos.sales.receipt');
});
