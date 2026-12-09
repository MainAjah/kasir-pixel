<?php

namespace App\Http\Controllers\Api;

use App\Actions\Dashboard\DashboardFeed;
use App\Actions\Dashboard\ShelfStock;
use App\Actions\Dashboard\TodaySummary;
use App\Enums\Post;
use App\Enums\Role;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

/**
 * Beranda lewat REST API (Tahap 11C, semua peran, hanya membaca): data awal
 * diorama, polling 5 detik, dan membuka pos. Isinya dipindah apa adanya dari
 * DashboardController, DashboardFeedController, dan DashboardPostController web.
 */
class DashboardController extends Controller
{
    /** Kartu "Hari Ini", isi rak, dan kursor polling saat Beranda dibuka. */
    public function index(TodaySummary $summary, ShelfStock $shelves): JsonResponse
    {
        return response()->json([
            'data' => [
                'today' => $summary->handle(),
                'shelves' => $shelves->handle(),
                // Kursor polling: penjualan yang sudah ada saat halaman dibuka tidak diputar ulang.
                'cursor' => DashboardFeed::cursor(),
            ],
        ]);
    }

    /** Polling tiap 5 detik: penjualan dan pembatalan baru, angka Hari Ini, isi rak. */
    public function feed(Request $request, DashboardFeed $feed): JsonResponse
    {
        $data = $request->validate([
            'sale' => ['required', 'integer', 'min:0'],
            'void' => ['required', 'integer', 'min:0'],
        ]);

        return response()->json($feed->handle((int) $data['sale'], (int) $data['void']));
    }

    /**
     * Membuka pos di Beranda (Tahap 5D-2). Pilihan fitur hanya dikirim bila peran
     * pengguna boleh membuka pos itu (Gate `open-post`); selain itu 403 dengan pesan
     * singkat untuk diorama. Tiap pilihan membawa `note` untuk yang nonaktif:
     * "segera hadir" bila halamannya belum ada, "khusus admin" bila hanya untuk admin.
     */
    public function post(Request $request, Post $post): JsonResponse
    {
        Gate::authorize('open-post', $post);

        $isAdmin = $request->user()->hasRole(Role::Admin->value);

        return response()->json([
            'key' => $post->value,
            'options' => array_map(function (array $option) use ($isAdmin) {
                $note = match (true) {
                    $option['route'] === null => 'segera hadir',
                    ($option['admin_only'] ?? false) && ! $isAdmin => 'khusus admin',
                    default => null,
                };

                return [
                    'label' => $option['label'],
                    'href' => $note === null
                        ? route($option['route'], absolute: false).(isset($option['fragment']) ? '#'.$option['fragment'] : '')
                        : null,
                    'note' => $note,
                ];
            }, $post->options()),
        ]);
    }
}
