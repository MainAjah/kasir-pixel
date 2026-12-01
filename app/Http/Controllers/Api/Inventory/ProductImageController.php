<?php

namespace App\Http\Controllers\Api\Inventory;

use App\Actions\Inventory\SetProductImage;
use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\ProductImageRequest;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Gambar barang untuk kartu kasir dan rak diorama lewat REST API (Tahap 11B, admin). */
class ProductImageController extends Controller
{
    /** Unggah (multipart, isian `image`); gambar lama diganti dan berkasnya dihapus. */
    public function store(ProductImageRequest $request, Product $product, SetProductImage $action): JsonResponse
    {
        $action->handle($product, $request->file('image'), $request->user()->id);

        return response()->json([
            'message' => 'Gambar barang disimpan.',
            'data' => ['image_url' => $product->fresh()->imageUrl()],
        ]);
    }

    public function destroy(Request $request, Product $product, SetProductImage $action): JsonResponse
    {
        $action->remove($product, $request->user()->id);

        return response()->json([
            'message' => 'Gambar barang dilepas.',
            'data' => ['image_url' => null],
        ]);
    }
}
