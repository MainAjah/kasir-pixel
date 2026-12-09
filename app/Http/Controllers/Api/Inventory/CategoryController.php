<?php

namespace App\Http\Controllers\Api\Inventory;

use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\CategoryRequest;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

/** Kategori produk lewat REST API (Tahap 11B, admin). Kategori yang dipakai produk tidak bisa dihapus. */
class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = Category::withCount('products')->orderBy('name')->get()
            ->map(fn (Category $c) => $this->present($c));

        return response()->json(['data' => $categories]);
    }

    public function store(CategoryRequest $request): JsonResponse
    {
        $category = Category::create($request->validated());

        return response()->json([
            'message' => 'Kategori ditambahkan.',
            'data' => $this->present($category->loadCount('products')),
        ], 201);
    }

    public function update(CategoryRequest $request, Category $category): JsonResponse
    {
        $category->update($request->validated());

        return response()->json([
            'message' => 'Kategori diperbarui.',
            'data' => $this->present($category->loadCount('products')),
        ]);
    }

    public function destroy(Category $category): JsonResponse
    {
        if ($category->products()->exists()) {
            throw ValidationException::withMessages([
                'name' => 'Kategori masih dipakai produk dan tidak bisa dihapus.',
            ]);
        }

        $category->delete();

        return response()->json(['message' => 'Kategori dihapus.']);
    }

    /** @return array{id: int, name: string, products_count: int} */
    private function present(Category $c): array
    {
        return ['id' => $c->id, 'name' => $c->name, 'products_count' => (int) $c->products_count];
    }
}
