<?php

use App\Http\Controllers\Members\MemberController;
use Illuminate\Support\Facades\Route;

/*
| Anggota dan simpanan (Tahap 4): admin dan bendahara. Kasir hanya mencari anggota
| di layar kasir. Tahap 11D: rute di sini hanya kerangka halaman (GET); data,
| setor, tarik, pembalikan, dan keluar anggota lewat REST API /api/v1 (routes/api.php)
| dengan penjaga peran yang sama.
*/
Route::middleware(['auth', 'role:admin|bendahara'])->prefix('anggota')->group(function () {
    Route::get('/', [MemberController::class, 'index'])->name('members.index');
    Route::get('baru', [MemberController::class, 'create'])->name('members.create');
    Route::get('{member}', [MemberController::class, 'show'])->name('members.show');
    Route::get('{member}/ubah', [MemberController::class, 'edit'])->name('members.edit');
});
