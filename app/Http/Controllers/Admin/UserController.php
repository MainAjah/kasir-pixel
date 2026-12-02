<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman kelola pengguna (Tahap 6B, admin). Tahap 11E: hanya kerangka; data dan
 * semua tulisan lewat `/api/v1/pengguna...` (Api\Admin\UserController).
 */
class UserController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('pengguna/index');
    }

    public function create(): Response
    {
        return Inertia::render('pengguna/form', ['userId' => null]);
    }

    public function edit(User $user): Response
    {
        return Inertia::render('pengguna/form', ['userId' => $user->id]);
    }
}
