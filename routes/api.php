<?php

use App\Http\Controllers\Api\Admin\AccessController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\Inventory\CategoryController;
use App\Http\Controllers\Api\Inventory\InventoryOptionsController;
use App\Http\Controllers\Api\Inventory\InventorySummaryController;
use App\Http\Controllers\Api\Inventory\ProductController as InventoryProductController;
use App\Http\Controllers\Api\Inventory\ProductImageController;
use App\Http\Controllers\Api\Inventory\StockAdjustmentController;
use App\Http\Controllers\Api\Inventory\StockOutController;
use App\Http\Controllers\Api\Inventory\StockReceiptController;
use App\Http\Controllers\Api\Inventory\SupplierController;
use App\Http\Controllers\Api\Members\MemberController;
use App\Http\Controllers\Api\Members\SavingsController;
use App\Http\Controllers\Api\Pos\LookupController;
use App\Http\Controllers\Api\Pos\PosController;
use App\Http\Controllers\Api\Pos\ShiftController;
use App\Http\Controllers\Api\Pos\StoreEventController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\Reports\InventoryReportController;
use App\Http\Controllers\Api\Reports\SalesReportController;
use App\Http\Controllers\Api\SaleController;
use App\Http\Controllers\Api\SimulateSaleController;
use App\Http\Controllers\Api\StockMovementController;
use App\Http\Controllers\Api\TokenController;
use App\Http\Middleware\EnsureUserIsActive;
use Illuminate\Support\Facades\Route;

/*
| REST API (Tahap 10), awalan /api/v1, semua JSON.
| Klien di luar browser memakai token Bearer (POST /api/v1/token); layar kasir yang
| sudah login memakai cookie sesinya (Sanctum stateful). Hak akses sama dengan rute web.
| Dokumentasi: docs/api.md.
*/

Route::prefix('v1')->name('api.')->group(function () {
    Route::post('token', [TokenController::class, 'store'])
        ->middleware('throttle:10,1')
        ->name('token.store');

    Route::middleware(['auth:sanctum', EnsureUserIsActive::class])->group(function () {
        Route::delete('token', [TokenController::class, 'destroy'])->name('token.destroy');

        // Tahap 11C: Beranda, semua peran, hanya membaca. Pos dijaga Gate `open-post`.
        Route::get('beranda', [DashboardController::class, 'index'])->name('dashboard.index');
        Route::get('beranda/peristiwa', [DashboardController::class, 'feed'])
            ->middleware('throttle:120,1')
            ->name('dashboard.feed');
        Route::get('beranda/pos/{post}', [DashboardController::class, 'post'])->name('dashboard.post');

        Route::middleware('role:kasir|admin')->group(function () {
            Route::get('produk', [ProductController::class, 'index'])->name('products.index');
            Route::get('produk/{product}', [ProductController::class, 'show'])
                ->whereNumber('product')
                ->name('products.show');
            Route::post('keranjang/hitung', [CartController::class, 'price'])->name('cart.price');
            Route::post('penjualan', [SaleController::class, 'store'])
                ->middleware('throttle:60,1')
                ->name('sales.store');
            Route::get('penjualan/{sale}', [SaleController::class, 'show'])
                ->whereNumber('sale')
                ->name('sales.show');

            // Tahap 11C: layar kasir. Uang tetap lewat OpenShift/CloseShift/CompleteSale.
            Route::get('penjualan', [SaleController::class, 'index'])->name('sales.index');
            Route::get('kasir', PosController::class)->name('pos.index');
            Route::post('kasir/shift', [ShiftController::class, 'store'])->name('pos.shift.store');
            Route::get('kasir/shift/tutup', [ShiftController::class, 'closing'])->name('pos.shift.closing');
            Route::post('kasir/shift/tutup', [ShiftController::class, 'close'])->name('pos.shift.close');
            Route::get('kasir/shift/{shift}', [ShiftController::class, 'show'])
                ->whereNumber('shift')
                ->name('pos.shift.show');
            Route::get('kasir/barcode/{barcode}', [LookupController::class, 'barcode'])->name('pos.lookup.barcode');
            Route::get('kasir/cari', [LookupController::class, 'search'])->name('pos.lookup.search');
            Route::get('kasir/anggota/cari', [LookupController::class, 'members'])->name('pos.lookup.members');
            Route::post('kasir/peristiwa', [StoreEventController::class, 'store'])
                ->middleware('throttle:240,1')
                ->name('pos.events.store');

            // Tahap 11B: Daftar Barang dan kartu angka Inventaris (kasir hanya membaca).
            Route::get('inventaris/ringkasan', InventorySummaryController::class)->name('inventory.summary');
            Route::get('inventaris/produk', [InventoryProductController::class, 'index'])->name('inventory.products.index');
        });

        // Tahap 11D: anggota dan simpanan, admin dan bendahara. Uang tetap lewat
        // PostSaving dan ExitMember (ledger hanya-tambah, satu transaksi per aksi).
        Route::middleware('role:admin|bendahara')->group(function () {
            Route::get('anggota', [MemberController::class, 'index'])->name('members.index');
            Route::post('anggota', [MemberController::class, 'store'])->name('members.store');
            Route::get('anggota/{member}', [MemberController::class, 'show'])
                ->whereNumber('member')->name('members.show');
            Route::put('anggota/{member}', [MemberController::class, 'update'])
                ->whereNumber('member')->name('members.update');
            Route::post('anggota/{member}/keluar', [MemberController::class, 'exit'])
                ->whereNumber('member')->name('members.exit');
            Route::get('anggota/{member}/simpanan', [SavingsController::class, 'index'])
                ->whereNumber('member')->name('members.savings.index');
            Route::post('anggota/{member}/simpanan', [SavingsController::class, 'store'])
                ->whereNumber('member')->name('members.savings.store');
            Route::post('simpanan/{entry}/balik', [SavingsController::class, 'reverse'])
                ->whereNumber('entry')->name('savings.reverse');
        });

        Route::middleware('role:admin')->group(function () {
            // Tahap 11E: kelola pengguna dan hak akses (SaveUser, ChangeUserRole, SetUserActive).
            Route::get('pengguna', [UserController::class, 'index'])->name('users.index');
            Route::post('pengguna', [UserController::class, 'store'])->name('users.store');
            Route::get('pengguna/{user}', [UserController::class, 'show'])
                ->whereNumber('user')->name('users.show');
            Route::put('pengguna/{user}', [UserController::class, 'update'])
                ->whereNumber('user')->name('users.update');
            Route::post('pengguna/{user}/nonaktifkan', [UserController::class, 'deactivate'])
                ->whereNumber('user')->name('users.deactivate');
            Route::post('pengguna/{user}/aktifkan', [UserController::class, 'activate'])
                ->whereNumber('user')->name('users.activate');
            Route::get('hak-akses', [AccessController::class, 'index'])->name('access.index');
            Route::put('hak-akses/pengguna/{user}', [AccessController::class, 'update'])
                ->whereNumber('user')->name('access.update');

            // Tahap 11C: pembatalan hanya admin (docs/skema.md K5), selama shift penjualan masih terbuka.
            Route::post('penjualan/{sale}/batal', [SaleController::class, 'void'])
                ->whereNumber('sale')
                ->name('sales.void');
            // Tahap 11C: satu penjualan acak sungguhan (lewat CompleteSale) untuk demo diorama.
            Route::post('diorama/simulasi', [SimulateSaleController::class, 'store'])
                ->middleware('throttle:60,1')
                ->name('diorama.simulate');

            Route::get('produk/{product}/mutasi', [StockMovementController::class, 'index'])
                ->whereNumber('product')
                ->name('products.movements');

            // Tahap 11A: laporan penjualan dan inventaris (hanya membaca) beserta CSV.
            Route::get('laporan/penjualan', [SalesReportController::class, 'index'])->name('reports.sales');
            Route::get('laporan/penjualan.csv', [SalesReportController::class, 'csv'])->name('reports.sales.csv');
            Route::get('laporan/inventaris', [InventoryReportController::class, 'index'])->name('reports.inventory');
            Route::get('laporan/inventaris.csv', [InventoryReportController::class, 'csv'])->name('reports.inventory.csv');

            // Tahap 11B: inventaris (baca dan tulis). Stok hanya lewat ReceiveStock/AdjustStock.
            Route::get('inventaris/opsi', InventoryOptionsController::class)->name('inventory.options');
            Route::post('inventaris/produk', [InventoryProductController::class, 'store'])->name('inventory.products.store');
            Route::get('inventaris/produk/{product}', [InventoryProductController::class, 'show'])
                ->whereNumber('product')->name('inventory.products.show');
            Route::put('inventaris/produk/{product}', [InventoryProductController::class, 'update'])
                ->whereNumber('product')->name('inventory.products.update');
            Route::post('inventaris/produk/{product}/gambar', [ProductImageController::class, 'store'])
                ->whereNumber('product')->name('inventory.products.image.store');
            Route::delete('inventaris/produk/{product}/gambar', [ProductImageController::class, 'destroy'])
                ->whereNumber('product')->name('inventory.products.image.destroy');

            Route::get('kategori', [CategoryController::class, 'index'])->name('categories.index');
            Route::post('kategori', [CategoryController::class, 'store'])->name('categories.store');
            Route::put('kategori/{category}', [CategoryController::class, 'update'])
                ->whereNumber('category')->name('categories.update');
            Route::delete('kategori/{category}', [CategoryController::class, 'destroy'])
                ->whereNumber('category')->name('categories.destroy');

            Route::get('supplier', [SupplierController::class, 'index'])->name('suppliers.index');
            Route::post('supplier', [SupplierController::class, 'store'])->name('suppliers.store');
            Route::get('supplier/{supplier}', [SupplierController::class, 'show'])
                ->whereNumber('supplier')->name('suppliers.show');
            Route::put('supplier/{supplier}', [SupplierController::class, 'update'])
                ->whereNumber('supplier')->name('suppliers.update');
            Route::post('supplier/{supplier}/nonaktifkan', [SupplierController::class, 'deactivate'])
                ->whereNumber('supplier')->name('suppliers.deactivate');
            Route::post('supplier/{supplier}/aktifkan', [SupplierController::class, 'activate'])
                ->whereNumber('supplier')->name('suppliers.activate');

            Route::get('penerimaan', [StockReceiptController::class, 'index'])->name('stock-receipts.index');
            Route::post('penerimaan', [StockReceiptController::class, 'store'])->name('stock-receipts.store');
            Route::get('penerimaan/{stockEntry}', [StockReceiptController::class, 'show'])
                ->whereNumber('stockEntry')->name('stock-receipts.show');

            Route::post('koreksi-stok', [StockAdjustmentController::class, 'store'])->name('stock-adjustments.store');
            Route::get('stok-keluar', [StockOutController::class, 'index'])->name('stock-out.index');
        });
    });
});
