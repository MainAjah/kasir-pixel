import HdButton from '@/components/hd2d/button';
import HdBadge from '@/components/hd2d/halaman/badge';
import HdTable, { HdTh } from '@/components/hd2d/halaman/table';
import { formatRupiah } from '@/lib/format';
import type { LedgerEntry } from '@/types';

/**
 * Riwayat ledger satu anggota. Hanya tampilan; aksi balik diteruskan ke induk.
 * Tahap B6b: tabel HD-2D. Sengaja tidak bisa diurutkan (seperti kartu stok):
 * kolom Saldo dibaca menurut urutan waktu.
 */
export default function LedgerTable({
    entries,
    onReverse,
}: {
    entries: LedgerEntry[];
    onReverse: (entry: LedgerEntry) => void;
}) {
    return (
        <HdTable caption="Riwayat simpanan">
            <thead>
                <tr>
                    <HdTh>Nomor</HdTh>
                    <HdTh>Waktu</HdTh>
                    <HdTh>Jenis</HdTh>
                    <HdTh align="kanan">Jumlah</HdTh>
                    <HdTh align="kanan">Saldo</HdTh>
                    <HdTh>Keterangan</HdTh>
                    <HdTh align="kanan">Aksi</HdTh>
                </tr>
            </thead>
            <tbody>
                {entries.length === 0 && (
                    <tr>
                        <td colSpan={7} className="hd-tabel__kosong">
                            Belum ada transaksi.
                        </td>
                    </tr>
                )}
                {entries.map((e) => (
                    <tr key={e.id} className="align-top">
                        <td className="font-mono whitespace-nowrap">
                            {e.number}
                        </td>
                        <td className="whitespace-nowrap">{e.time}</td>
                        <td>
                            <span className="font-semibold">
                                {e.type_label}
                                {e.period && ` ${e.period}`}
                            </span>
                            <span className="hd-tabel__redup block">
                                {e.entry_label}
                            </span>
                            {(e.is_reversal || e.is_reversed) && (
                                <span className="mt-1 flex flex-wrap gap-1.5">
                                    {e.is_reversal && (
                                        <HdBadge tone="biru">Pembalik</HdBadge>
                                    )}
                                    {e.is_reversed && (
                                        <HdBadge tone="redup">
                                            Sudah dibalik
                                        </HdBadge>
                                    )}
                                </span>
                            )}
                        </td>
                        <td
                            className={
                                e.amount < 0
                                    ? 'hd-tabel__kanan hd-tabel__angka whitespace-nowrap text-[color:var(--hd-merah)]'
                                    : 'hd-tabel__kanan hd-tabel__angka whitespace-nowrap'
                            }
                        >
                            {e.amount > 0 ? '+' : ''}
                            {formatRupiah(e.amount)}
                        </td>
                        <td className="hd-tabel__kanan hd-tabel__angka font-semibold whitespace-nowrap">
                            {formatRupiah(e.balance_after)}
                        </td>
                        <td>
                            {e.note ?? '-'}
                            <span className="hd-tabel__redup block">
                                {e.by}
                            </span>
                        </td>
                        <td className="hd-tabel__kanan">
                            {e.can_reverse && (
                                <HdButton
                                    variant="sekunder"
                                    size="kecil"
                                    aria-label={`Balik ${e.number}`}
                                    onClick={() => onReverse(e)}
                                >
                                    Balik
                                </HdButton>
                            )}
                        </td>
                    </tr>
                ))}
            </tbody>
        </HdTable>
    );
}
