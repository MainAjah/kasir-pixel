<?php

namespace App\Actions\Suppliers;

use App\Actions\Activity\LogActivity;
use App\Models\Supplier;
use Illuminate\Support\Facades\DB;

/**
 * Hapus supplier (keputusan pemilik 16 Des 2026): hapus lunak, boleh kapan saja.
 * Supplier terhapus hilang dari daftar dan dari pilihan Barang masuk, tetapi
 * penerimaan lama tetap menampilkan nama dan kontaknya (StockEntry::supplier
 * membaca withTrashed()). Menonaktifkan tetap tersedia lewat SetSupplierActive.
 */
class DeleteSupplier
{
    public function __construct(private LogActivity $logActivity) {}

    public function handle(Supplier $supplier, int $userId): void
    {
        DB::transaction(function () use ($supplier, $userId) {
            $supplier->delete();

            $this->logActivity->handle('supplier.deleted', $supplier, [
                'name' => $supplier->name,
                'entries' => $supplier->stockEntries()->count(),
            ], $userId);
        });
    }
}
