import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import ApiMemberController from '@/actions/App/Http/Controllers/Api/Members/MemberController';
import SavingsController from '@/actions/App/Http/Controllers/Api/Members/SavingsController';
import MemberController from '@/actions/App/Http/Controllers/Members/MemberController';
import { ApiErrorPanel, ApiLoading } from '@/components/api-status';
import Heading from '@/components/heading';
import ExitMemberDialog from '@/components/members/exit-member-dialog';
import LedgerTable from '@/components/members/ledger-table';
import ReverseDialog from '@/components/members/reverse-dialog';
import SaldoCards from '@/components/members/saldo-cards';
import SavingsForm from '@/components/members/savings-form';
import NativeSelect from '@/components/native-select';
import Pagination from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useApi } from '@/hooks/use-api';
import { pageQuery, toPageLinks } from '@/lib/api';
import { formatBulan, formatTanggal, formatWaktu } from '@/lib/format';
import { SAVINGS_TYPES } from '@/lib/savings';
import type {
    Balances,
    LedgerEntry,
    MemberSummary,
    MonthOption,
    Paginated,
    Rates,
} from '@/types';

type ApiMember = MemberSummary & {
    balances: Balances;
    rates: Rates;
    months: MonthOption[];
};

type ApiEntry = Omit<LedgerEntry, 'time'> & { occurred_at: string };

/**
 * Buku simpanan satu anggota: data, saldo per jenis, form setor/tarik, dan riwayat.
 * Sejak Tahap 11D halaman ini kerangka: data dari `GET /api/v1/anggota/{id}` dan
 * `GET /api/v1/anggota/{id}/simpanan` (jenis dan halaman dari query alamat); setelah
 * setor, tarik, balik, atau keluar, keduanya dimuat ulang dari server.
 */
export default function Buku({ memberId }: { memberId: number }) {
    const page = usePage();
    const query = pageQuery(page.url);
    const detail = useApi<{ data: ApiMember }>(
        ApiMemberController.show.url(memberId),
    );
    const ledger = useApi<Paginated<ApiEntry> & { filter: string | null }>(
        SavingsController.index.url(memberId),
        { jenis: query.jenis, page: query.page },
    );
    // Form setor/tarik dipasang ulang setelah tiap perubahan, seperti sesudah
    // pengalihan halaman dulu (bulan wajib dan nominal kembali ke awal).
    const [version, setVersion] = useState(0);
    const error = detail.error ?? ledger.error;

    if (!detail.data || !ledger.data) {
        return (
            <div className="space-y-6 p-4">
                <Head title="Buku simpanan" />
                {error ? (
                    <ApiErrorPanel
                        error={error}
                        onRetry={() => {
                            detail.reload();
                            ledger.reload();
                        }}
                    />
                ) : (
                    <ApiLoading label="Memuat buku simpanan" />
                )}
            </div>
        );
    }

    const m = detail.data.data;
    const refresh = () => {
        detail.reload();
        ledger.reload();
        setVersion((v) => v + 1);
    };

    return (
        <BukuBody
            member={{
                ...m,
                joined_at: formatTanggal(m.joined_at),
                exited_at: m.exited_at ? formatTanggal(m.exited_at) : null,
            }}
            balances={m.balances}
            rates={m.rates}
            months={m.months}
            entries={{
                ...ledger.data,
                data: ledger.data.data.map(({ occurred_at, ...e }) => ({
                    ...e,
                    time: formatWaktu(occurred_at),
                    period: formatBulan(e.period),
                })),
                links: toPageLinks(ledger.data.links, page.url),
            }}
            filter={ledger.data.filter}
            version={version}
            onChanged={refresh}
        />
    );
}

function BukuBody({
    member,
    balances,
    rates,
    months,
    entries,
    filter,
    version,
    onChanged,
}: {
    member: MemberSummary;
    balances: Balances;
    rates: Rates;
    months: MonthOption[];
    entries: Paginated<LedgerEntry>;
    filter: string | null;
    version: number;
    onChanged: () => void;
}) {
    const [target, setTarget] = useState<LedgerEntry | null>(null);
    const [open, setOpen] = useState(false);
    const total = balances.pokok + balances.wajib + balances.sukarela;

    return (
        <>
            <Head title={`Buku simpanan ${member.name}`} />

            <div className="space-y-6 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title={member.name}
                        description={`${member.number} · bergabung ${member.joined_at}${member.exited_at ? ` · keluar ${member.exited_at}` : ''}`}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge
                            variant={
                                member.is_active ? 'secondary' : 'destructive'
                            }
                        >
                            {member.status_label}
                        </Badge>
                        <Button variant="secondary" asChild>
                            <Link href={MemberController.edit(member.id)}>
                                Ubah data
                            </Link>
                        </Button>
                        {member.is_active && (
                            <ExitMemberDialog
                                memberId={member.id}
                                memberName={member.name}
                                total={total}
                                onDone={onChanged}
                            />
                        )}
                    </div>
                </div>

                <p className="text-sm text-muted-foreground">
                    {[member.phone, member.address]
                        .filter(Boolean)
                        .join(' · ') || 'Tanpa kontak'}
                </p>

                <SaldoCards balances={balances} />

                {member.is_active ? (
                    <SavingsForm
                        key={version}
                        memberId={member.id}
                        rates={rates}
                        months={months}
                        onSaved={onChanged}
                    />
                ) : (
                    <p className="rounded-md border p-4 text-sm text-muted-foreground">
                        Anggota sudah keluar: tidak ada setoran atau penarikan
                        baru. Koreksi tetap bisa lewat tombol Balik pada
                        riwayat.
                    </p>
                )}

                <section className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="font-medium">Riwayat</h3>
                        <NativeSelect
                            className="w-48"
                            aria-label="Saring jenis"
                            value={filter ?? ''}
                            onChange={(e) =>
                                router.get(
                                    MemberController.show.url(member.id, {
                                        query: {
                                            jenis: e.target.value || undefined,
                                        },
                                    }),
                                    {},
                                    {
                                        preserveScroll: true,
                                        preserveState: true,
                                    },
                                )
                            }
                        >
                            <option value="">Semua jenis</option>
                            {SAVINGS_TYPES.map((t) => (
                                <option key={t.value} value={t.value}>
                                    {t.label}
                                </option>
                            ))}
                        </NativeSelect>
                    </div>

                    <LedgerTable
                        entries={entries.data}
                        onReverse={(e) => {
                            setTarget(e);
                            setOpen(true);
                        }}
                    />
                    <Pagination links={entries.links} />
                </section>
            </div>

            <ReverseDialog
                entry={target}
                open={open}
                onClose={() => setOpen(false)}
                onDone={onChanged}
            />
        </>
    );
}

Buku.layout = {
    breadcrumbs: [
        { title: 'Anggota', href: MemberController.index() },
        { title: 'Buku simpanan', href: MemberController.index() },
    ],
};
