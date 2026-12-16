<?php

namespace App\Http\Controllers\Api\Inventory;

use App\Actions\Inventory\DeleteProduct;
use App\Actions\Inventory\SaveProduct;
use App\Actions\Inventory\SetProductImage;
use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\ProductRequest;
use App\Models\Product;
use App\Models\ProductUnit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Kelola produk lewat REST API (Tahap 11B). Daftar boleh dibaca kasir dan admin
 * (termasuk produk nonaktif, ditandai); membuat, mengubah, dan menghapus hanya admin
 * (dijaga rute). Aturan produk dan satuan tetap di SaveProduct dan DeleteProduct.
 */
class ProductController extends Controller
{
    /** Daftar Barang berhalaman: cari nama, SKU, atau barcode tepat; saring stok menipis. */
    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('q', ''));
        $low = $request->boolean('menipis');

        $products = Product::query()
            ->withStock()
            ->with(['category:id,name', 'baseUnit:id,product_id,name,sell_price'])
            ->when($search !== '', fn ($q) => $q->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%")
                    ->orWhereHas('units', fn ($u) => $u->where('barcode', $search));
            }))
            ->when($low, fn ($q) => $q->lowStock())
            ->orderBy('name')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Product $p) => [
                'id' => $p->id,
                'sku' => $p->sku,
                'name' => $p->name,
                'image_url' => $p->imageUrl(),
                'category' => $p->category?->name,
                'stock' => (int) ($p->stock ?? 0),
                'min_stock' => $p->min_stock,
                'is_active' => $p->is_active,
                'base_unit' => $p->baseUnit?->name,
                'base_price' => $p->baseUnit?->sell_price,
                'is_low' => ((int) ($p->stock ?? 0)) <= $p->min_stock,
            ]);

        return response()->json($products);
    }

    /** Isi formulir ubah produk: data produk dan satuannya. */
    public function show(Product $product): JsonResponse
    {
        return response()->json(['data' => $this->present($product)]);
    }

    public function store(ProductRequest $request, SaveProduct $action, SetProductImage $image): JsonResponse
    {
        $product = $action->handle(null, $request->productData(), $request->user()->id);

        // Tahap 6D: gambar yang dipilih di form tambah dipasang setelah produk tersimpan.
        if ($request->hasFile('image')) {
            $image->handle($product, $request->file('image'), $request->user()->id);
        }

        return response()->json([
            'message' => 'Produk disimpan.',
            'data' => $this->present($product->fresh()),
        ], 201);
    }

    public function update(ProductRequest $request, Product $product, SaveProduct $action): JsonResponse
    {
        // Gambar saat mengubah lewat endpoint gambar (ProductImageController).
        $action->handle($product, $request->productData(), $request->user()->id);

        return response()->json([
            'message' => 'Produk diperbarui.',
            'data' => $this->present($product->fresh()),
        ]);
    }

    /** Hapus lunak (DeleteProduct): ditolak 422 selama produk ada di penjualan shift yang masih buka. */
    public function destroy(Request $request, Product $product, DeleteProduct $action): JsonResponse
    {
        $action->handle($product, $request->user()->id);

        return response()->json(['message' => "Produk {$product->name} dihapus."]);
    }

    /** @return array<string, mixed> */
    private function present(Product $product): array
    {
        $product->load('units');

        return [
            'id' => $product->id,
            'sku' => $product->sku,
            'name' => $product->name,
            'category_id' => $product->category_id,
            'min_stock' => $product->min_stock,
            'is_active' => $product->is_active,
            'image_url' => $product->imageUrl(),
            'has_movements' => $product->hasMovements(),
            'units' => $product->units->map(fn (ProductUnit $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'conversion' => $u->conversion,
                'sell_price' => $u->sell_price,
                'barcode' => $u->barcode,
                'is_base' => $u->is_base,
                'in_use' => $u->isInUse(),
            ])->values(),
        ];
    }
}
