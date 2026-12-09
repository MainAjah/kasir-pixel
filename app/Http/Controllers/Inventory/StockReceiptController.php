<?php

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Models\StockEntry;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman Barang masuk (penerimaan barang): daftar, detail, dan formulir.
 * Tahap 11B: hanya kerangka; data dan simpan lewat `/api/v1/penerimaan`
 * (Api\Inventory\StockReceiptController).
 */
class StockReceiptController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('inventaris/penerimaan/index');
    }

    public function show(StockEntry $stockEntry): Response
    {
        return Inertia::render('inventaris/penerimaan/show', ['entryId' => $stockEntry->id]);
    }

    public function create(): Response
    {
        return Inertia::render('inventaris/penerimaan/create');
    }
}
