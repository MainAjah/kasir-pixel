<?php

use App\Http\Controllers\Admin\AccessController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Reports\InventoryReportController;
use App\Http\Controllers\Reports\SalesReportController;
use Illuminate\Support\Facades\Route;

/*
| Tahap 6B dan 6C: kelola pengguna, hak akses, dan laporan; hanya admin (pengelola
| koperasi). Sejak Tahap 11A (laporan) dan 11E (pengguna, hak akses) rute di sini
| hanya kerangka halaman (GET); data dan semua tulisan lewat REST API /api/v1.
*/
Route::middleware(['auth', 'role:admin'])->group(function () {
    Route::get('pengguna', [UserController::class, 'index'])->name('users.index');
    Route::get('pengguna/baru', [UserController::class, 'create'])->name('users.create');
    Route::get('pengguna/{user}/ubah', [UserController::class, 'edit'])->name('users.edit');

    Route::get('hak-akses', [AccessController::class, 'index'])->name('access.index');

    Route::get('laporan/penjualan', [SalesReportController::class, 'index'])->name('reports.sales');
    Route::get('laporan/inventaris', [InventoryReportController::class, 'index'])->name('reports.inventory');
});
