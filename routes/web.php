<?php

use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

// Beranda (Tahap 5D-1): semua peran. Tahap 11C: kerangka; data awal, polling
// 5 detik, dan pos (Gate `open-post`) lewat /api/v1/beranda (routes/api.php).
Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
});

// Pratinjau mesin diorama (Tahap 5B): hanya admin, tidak membaca atau menulis data.
Route::middleware(['auth', 'role:admin'])->group(function () {
    Route::inertia('diorama-lab', 'diorama-lab')->name('diorama.lab');

    // Tahap 5H: prototipe diorama 3D (three.js), terpisah dari Beranda dan diorama lab.
    Route::inertia('diorama-3d-lab', 'diorama-3d-lab')->name('diorama.lab3d');

    // Tahap HD-2D B1: pratinjau token dan komponen dasar, data contoh saja.
    Route::inertia('hd2d-lab', 'hd2d-lab')->name('hd2d.lab');

    // Tahap HD-2D B2: pratinjau adegan HD2DScene sebelum dipasang di kasir.
    Route::inertia('hd2d-scene-lab', 'hd2d-scene-lab')->name('hd2d.scene-lab');

    // Tahap 6: tombol "Simulasi pesanan" di lab memanggil POST /api/v1/diorama/simulasi (Tahap 11C).
});

require __DIR__.'/settings.php';
require __DIR__.'/inventory.php';
require __DIR__.'/pos.php';
require __DIR__.'/members.php';
require __DIR__.'/admin.php';
