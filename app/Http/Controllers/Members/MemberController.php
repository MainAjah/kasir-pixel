<?php

namespace App\Http\Controllers\Members;

use App\Http\Controllers\Controller;
use App\Models\Member;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Halaman anggota: daftar, formulir, dan buku simpanan (admin dan bendahara).
 * Tahap 11D: hanya kerangka; data dan semua tulisan lewat `/api/v1/anggota...`
 * dan `/api/v1/simpanan/{id}/balik` (Api\Members\*).
 */
class MemberController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('anggota/index');
    }

    public function create(): Response
    {
        return Inertia::render('anggota/form', ['memberId' => null]);
    }

    public function edit(Member $member): Response
    {
        return Inertia::render('anggota/form', ['memberId' => $member->id]);
    }

    public function show(Member $member): Response
    {
        return Inertia::render('anggota/buku', ['memberId' => $member->id]);
    }
}
