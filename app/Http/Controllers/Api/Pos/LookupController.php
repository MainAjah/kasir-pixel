<?php

namespace App\Http\Controllers\Api\Pos;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductUnit;
use App\Support\PosProduct;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Pencarian untuk layar kasir lewat REST API (Tahap 11C, kasir dan admin). Hanya
 * membaca, hanya produk aktif. Isinya dipindah apa adanya dari controller web lama
 * (LookupController). Pencarian anggota dihapus bersama fitur anggota (15 Des 2026).
 */
class LookupController extends Controller
{
    /** Scanner USB: satu barcode menunjuk satu satuan (barcode dus menghasilkan satuan dus). */
    public function barcode(string $barcode): JsonResponse
    {
        $unit = ProductUnit::query()
            ->with('product')
            ->where('barcode', $barcode)
            ->whereHas('product', fn ($q) => $q->where('is_active', true))
            ->first();

        if ($unit === null) {
            return response()->json(['message' => "Barcode {$barcode} tidak ditemukan."], 404);
        }

        return response()->json(['data' => PosProduct::unit($unit)]);
    }

    /** Pencarian manual: nama, SKU, atau barcode. Hasil per produk dengan semua satuannya. */
    public function search(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));

        if ($q === '') {
            return response()->json(['data' => []]);
        }

        $products = Product::query()
            ->where('is_active', true)
            ->where(function ($query) use ($q) {
                $query->where('name', 'like', $this->like($q))
                    ->orWhere('sku', 'like', $this->like($q))
                    ->orWhereHas('units', fn ($u) => $u->where('barcode', $q));
            })
            ->with('units.product')
            ->orderBy('name')
            ->limit(10)
            ->get();

        return response()->json(['data' => $products->map(fn (Product $p) => [
            'id' => $p->id,
            'sku' => $p->sku,
            'name' => $p->name,
            'units' => $p->units->sortByDesc('is_base')->values()->map(fn (ProductUnit $u) => PosProduct::unit($u)),
        ])->values()]);
    }

    /** Persen dan garis bawah diperlakukan sebagai huruf biasa. */
    private function like(string $q): string
    {
        return '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $q).'%';
    }
}
