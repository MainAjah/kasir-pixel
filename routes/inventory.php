<?php

use App\Http\Controllers\Inventory\CategoryController;
use App\Http\Controllers\Inventory\ProductController;
use App\Http\Controllers\Inventory\StockAdjustmentController;
use App\Http\Controllers\Inventory\StockCardController;
use App\Http\Controllers\Inventory\StockOutController;
use App\Http\Controllers\Inventory\StockReceiptController;
use App\Http\Controllers\Inventory\SupplierController;
use Illuminate\Support\Facades\Route;

/*
| Tahap 11B: rute di sini hanya kerangka halaman (GET). Data dibaca dan ditulis
| halaman lewat REST API /api/v1 (routes/api.php); penjaga peran tetap sama,
| sehingga membuka alamat halaman tanpa hak tetap 403.
*/

// Kasir boleh membaca daftar produk (Tahap 3); halaman lain tetap admin.
Route::middleware(['auth', 'role:kasir|admin'])->group(function () {
    Route::get('produk', [ProductController::class, 'index'])->name('products.index');
});

// Inventaris (Tahap 2): hanya admin.
Route::middleware(['auth', 'role:admin'])->group(function () {
    Route::get('produk/baru', [ProductController::class, 'create'])->name('products.create');
    Route::get('produk/{product}/ubah', [ProductController::class, 'edit'])->name('products.edit');
    Route::get('produk/{product}/kartu-stok', [StockCardController::class, 'show'])->name('products.stock-card');

    Route::get('penerimaan-barang', [StockReceiptController::class, 'index'])->name('stock-receipts.index');
    Route::get('penerimaan-barang/baru', [StockReceiptController::class, 'create'])->name('stock-receipts.create');
    // Detail penerimaan (Tahap 5E-2): hanya membaca.
    Route::get('penerimaan-barang/{stockEntry}', [StockReceiptController::class, 'show'])
        ->whereNumber('stockEntry')->name('stock-receipts.show');

    // Tab Stok Keluar di halaman Inventaris (Tahap 5E-2): hanya membaca ledger.
    Route::get('stok-keluar', [StockOutController::class, 'index'])->name('stock-out.index');

    Route::get('koreksi-stok', [StockAdjustmentController::class, 'create'])->name('stock-adjustments.create');

    // Supplier (Tahap 6B): data master, dinonaktifkan atau (sejak 16 Des 2026) dihapus lunak.
    Route::get('supplier', [SupplierController::class, 'index'])->name('suppliers.index');
    Route::get('supplier/baru', [SupplierController::class, 'create'])->name('suppliers.create');
    Route::get('supplier/{supplier}/ubah', [SupplierController::class, 'edit'])->name('suppliers.edit');

    Route::get('kategori', [CategoryController::class, 'index'])->name('categories.index');
});
