<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * Pelanggaran aturan ledger stok. Pesannya aman ditampilkan ke pengguna.
 *
 * Untuk stok kurang, barang yang gagal ikut dibawa (productId, productName,
 * available, requested; satuan dasar) supaya klien API bisa menunjuk barisnya.
 * Tahap T: `items` memuat SEMUA barang yang gagal; properti tunggal di atas
 * tetap diisi barang gagal pertama agar klien lama tidak berubah.
 */
class StockException extends RuntimeException
{
    public ?int $productId = null;

    public ?string $productName = null;

    public ?int $available = null;

    public ?int $requested = null;

    /** @var list<array{product_id: int|null, product_name: string, available: int, requested: int}> */
    public array $items = [];

    public static function insufficient(string $productName, int $available, int $requested, ?int $productId = null): self
    {
        return self::insufficientItems([[
            'product_id' => $productId,
            'product_name' => $productName,
            'available' => $available,
            'requested' => $requested,
        ]]);
    }

    /**
     * Stok beberapa barang kurang sekaligus (urutan keranjang). Satu barang memakai
     * pesan yang sama dengan insufficient().
     *
     * @param  non-empty-list<array{product_id: int|null, product_name: string, available: int, requested: int}>  $items
     */
    public static function insufficientItems(array $items): self
    {
        $first = $items[0];

        $message = count($items) === 1
            ? "Stok {$first['product_name']} tidak cukup: tersedia {$first['available']}, diminta {$first['requested']} (satuan dasar)."
            : 'Stok '.count($items).' barang tidak cukup: '.implode(', ', array_map(
                fn (array $i) => "{$i['product_name']} (tersedia {$i['available']}, diminta {$i['requested']})",
                $items,
            )).' (satuan dasar).';

        $e = new self($message);
        $e->items = $items;
        $e->productId = $first['product_id'];
        $e->productName = $first['product_name'];
        $e->available = $first['available'];
        $e->requested = $first['requested'];

        return $e;
    }

    public static function invalid(string $message): self
    {
        return new self($message);
    }

    /** Stok kurang (bukan pelanggaran bentuk mutasi). */
    public function isInsufficient(): bool
    {
        return $this->requested !== null;
    }
}
