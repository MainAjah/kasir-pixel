<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman Supplier (Tahap 6B, admin, dijaga rute `role:admin`). Tahap 11B: hanya
 * kerangka; data dan simpan lewat `/api/v1/supplier` (Api\Inventory\SupplierController).
 */
class SupplierController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('inventaris/supplier/index');
    }

    public function create(): Response
    {
        return Inertia::render('inventaris/supplier/form', ['supplierId' => null]);
    }

    public function edit(Supplier $supplier): Response
    {
        return Inertia::render('inventaris/supplier/form', ['supplierId' => $supplier->id]);
    }
}
