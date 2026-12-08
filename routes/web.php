<?php

use App\Http\Controllers\DashboardController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Tahap B7: "/" tidak lagi menampilkan halaman sambutan bawaan Laravel. Tamu
// diarahkan ke login, pengguna yang sudah masuk ke Beranda. Nama rute tetap
// 'home' karena keluar (logout) mengarah ke sini.
Route::get('/', fn (Request $request) => redirect(
    $request->user() ? route('dashboard') : route('login'),
))->name('home');

// Beranda (Tahap 5D-1): semua peran. Tahap 11C: kerangka; data awal, polling
// 5 detik, dan pos (Gate `open-post`) lewat /api/v1/beranda (routes/api.php).
Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
});

// Lab pratinjau HD-2D: hanya admin, tidak membaca atau menulis data. Lab diorama
// lama (/diorama-lab, /diorama-3d-lab) dihapus di Tahap HD-2D B6.
Route::middleware(['auth', 'role:admin'])->group(function () {
    // Tahap HD-2D B1: pratinjau token dan komponen dasar, data contoh saja.
    Route::inertia('hd2d-lab', 'hd2d-lab')->name('hd2d.lab');

    // Tahap HD-2D B2: pratinjau adegan HD2DScene sebelum dipasang di kasir.
    Route::inertia('hd2d-scene-lab', 'hd2d-scene-lab')->name('hd2d.scene-lab');
});

require __DIR__.'/settings.php';
require __DIR__.'/inventory.php';
require __DIR__.'/pos.php';
require __DIR__.'/members.php';
require __DIR__.'/admin.php';
