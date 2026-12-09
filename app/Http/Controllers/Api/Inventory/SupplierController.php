<?php

namespace App\Http\Controllers\Api\Inventory;

use App\Actions\Suppliers\SaveSupplier;
use App\Actions\Suppliers\SetSupplierActive;
use App\Http\Controllers\Controller;
use App\Http\Requests\Inventory\SupplierRequest;
use App\Models\Supplier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Supplier lewat REST API (Tahap 11B, admin): data master, dinonaktifkan bukan dihapus. */
class SupplierController extends Controller
{
    public function index(): JsonResponse
    {
        $suppliers = Supplier::query()
            ->withCount('stockEntries')
            ->orderByDesc('is_active')
            ->orderBy('name')
            ->paginate(20)
            ->through(fn (Supplier $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'contact' => $s->contact,
                'address' => $s->address,
                'note' => $s->note,
                'is_active' => $s->is_active,
                'entries' => $s->stock_entries_count,
            ]);

        return response()->json($suppliers);
    }

    public function show(Supplier $supplier): JsonResponse
    {
        return response()->json(['data' => $this->present($supplier)]);
    }

    public function store(SupplierRequest $request, SaveSupplier $action): JsonResponse
    {
        $supplier = $action->handle(null, $request->supplierData(), $request->user()->id);

        return response()->json([
            'message' => "Supplier {$supplier->name} ditambahkan.",
            // fresh(): nilai bawaan kolom (is_active) baru terbaca setelah dimuat ulang.
            'data' => $this->present($supplier->fresh()),
        ], 201);
    }

    public function update(SupplierRequest $request, Supplier $supplier, SaveSupplier $action): JsonResponse
    {
        $supplier = $action->handle($supplier, $request->supplierData(), $request->user()->id);

        return response()->json([
            'message' => "Supplier {$supplier->name} diperbarui.",
            'data' => $this->present($supplier),
        ]);
    }

    public function deactivate(Request $request, Supplier $supplier, SetSupplierActive $action): JsonResponse
    {
        $supplier = $action->handle($supplier, false, $request->user()->id);

        return response()->json([
            'message' => "Supplier {$supplier->name} dinonaktifkan.",
            'data' => $this->present($supplier),
        ]);
    }

    public function activate(Request $request, Supplier $supplier, SetSupplierActive $action): JsonResponse
    {
        $supplier = $action->handle($supplier, true, $request->user()->id);

        return response()->json([
            'message' => "Supplier {$supplier->name} diaktifkan.",
            'data' => $this->present($supplier),
        ]);
    }

    /** @return array<string, mixed> */
    private function present(Supplier $supplier): array
    {
        return $supplier->only(['id', 'name', 'contact', 'address', 'note', 'is_active']);
    }
}
