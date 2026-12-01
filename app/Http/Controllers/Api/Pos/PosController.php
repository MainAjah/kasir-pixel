<?php

namespace App\Http\Controllers\Api\Pos;

use App\Http\Controllers\Controller;
use App\Models\CashShift;
use App\Models\Product;
use App\Models\ProductUnit;
use App\Models\Sale;
use App\Support\PosProduct;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Data layar kasir lewat REST API (Tahap 11C, kasir dan admin): shift aktif,
 * kasir yang login, dan katalog. Isinya dipindah apa adanya dari controller web
 * lama. Hanya membaca; harga yang dipakai saat bayar tetap dihitung ulang server.
 */
class PosController extends Controller
{
    /** Bila belum ada shift aktif, `shift` null dan katalog kosong (halaman meminta kas awal). */
    public function __invoke(Request $request): JsonResponse
    {
        $shift = CashShift::activeFor($request->user());

        return response()->json([
            'data' => [
                'shift' => $shift ? [
                    'id' => $shift->id,
                    'opened_at' => $shift->opened_at->timezone(config('app.display_timezone'))->format('Y-m-d H:i:s'),
                    'opening_cash' => $shift->opening_cash,
                    'sales_count' => Sale::where('cash_shift_id', $shift->id)->whereDoesntHave('void')->count(),
                ] : null,
                'cashier' => ['id' => $request->user()->id, 'name' => $request->user()->name],
                'catalog' => $shift ? $this->catalog() : [],
            ],
        ]);
    }

    /**
     * Katalog untuk grid produk (Tahap 5E-1): produk aktif dengan kategori, stok dari
     * ledger, dan semua satuannya (satuan dasar lebih dulu).
     *
     * @return list<array<string, mixed>>
     */
    private function catalog(): array
    {
        return Product::query()
            ->where('is_active', true)
            ->withStock()
            ->with(['category:id,name', 'units'])
            ->orderBy('name')
            ->get()
            ->map(function (Product $product) {
                $stock = (int) $product->stock;

                return [
                    'id' => $product->id,
                    'sku' => $product->sku,
                    'name' => $product->name,
                    'image_url' => $product->imageUrl(),
                    'category' => $product->category?->name,
                    'stock' => $stock,
                    'min_stock' => $product->min_stock,
                    'units' => $product->units
                        ->sortBy([['is_base', 'desc'], ['conversion', 'asc']])
                        ->values()
                        ->map(function (ProductUnit $unit) use ($product, $stock) {
                            $unit->setRelation('product', $product);

                            return PosProduct::unit($unit, $stock);
                        })
                        ->all(),
                ];
            })
            ->values()
            ->all();
    }
}
