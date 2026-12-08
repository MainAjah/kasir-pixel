<?php

namespace App\Http;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Halaman galat HD-2D (Tahap B7). Mengganti tampilan galat bawaan Laravel
 * untuk permintaan web dengan halaman Inertia `galat`. Hanya tampilan: kode
 * status dan header batas permintaan (Retry-After) tetap sama, dan permintaan
 * API atau JSON tidak disentuh. Pesan teknis (isi pengecualian) tidak pernah
 * dikirim ke halaman; yang dikirim hanya kode status, judul baku, status
 * masuk untuk memilih tombol kembali, dan lama tunggu untuk 429.
 */
class ErrorPage
{
    /** Selalu memakai halaman HD-2D. */
    public const ALWAYS = [403, 404, 419, 429];

    /** Memakai halaman HD-2D hanya bila APP_DEBUG mati. */
    public const WHEN_NOT_DEBUG = [500, 503];

    /** Header yang dibawa dari respons asli (batas permintaan). */
    private const KEEP_HEADERS = ['Retry-After', 'X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset'];

    public static function render(Response $response, Request $request): Response
    {
        $status = $response->getStatusCode();

        if ($request->is('api/*') || $request->expectsJson() || ! self::handles($status)) {
            return $response;
        }

        $page = Inertia::render('galat', [
            'status' => $status,
            // 419 bukan kode HTTP baku, jadi judulnya ditulis sendiri (sama dengan Laravel).
            'judul' => __($status === 419 ? 'Page Expired' : (Response::$statusTexts[$status] ?? 'Error')),
            // Alamat yang tidak cocok dengan rute mana pun tidak melewati grup
            // web, jadi sesinya tidak terbaca: status masuk tidak diketahui (null)
            // dan tombolnya ke "/", yang mengalihkan ke login atau Beranda.
            'masuk' => $request->hasSession() ? $request->user() !== null : null,
            'tunggu' => $status === 429 ? self::retryAfter($response) : null,
        ])->toResponse($request)->setStatusCode($status);

        foreach (self::KEEP_HEADERS as $header) {
            if ($response->headers->has($header)) {
                $page->headers->set($header, $response->headers->get($header));
            }
        }

        return $page;
    }

    public static function handles(int $status): bool
    {
        return in_array($status, self::ALWAYS, true)
            || (! config('app.debug') && in_array($status, self::WHEN_NOT_DEBUG, true));
    }

    /** Detik tunggu dari header Retry-After (bilangan bulat), atau null. */
    private static function retryAfter(Response $response): ?int
    {
        $value = $response->headers->get('Retry-After');

        return is_numeric($value) ? max(0, (int) $value) : null;
    }
}
