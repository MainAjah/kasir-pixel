import { Head } from '@inertiajs/react';
import ApiMemberController from '@/actions/App/Http/Controllers/Api/Members/MemberController';
import MemberController from '@/actions/App/Http/Controllers/Members/MemberController';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import HdPanel from '@/components/hd2d/panel';
import MemberForm from '@/components/members/member-form';
import { useApi } from '@/hooks/use-api';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';

type MemberData = {
    id: number;
    number: string;
    name: string;
    phone: string | null;
    address: string | null;
    joined_at: string;
    status: string;
};

/**
 * Form buat dan ubah anggota. Sejak Tahap 11D isi lama dari
 * `GET /api/v1/anggota/{id}`, simpan lewat REST API. Tahap B6b: HD-2D.
 */
export default function AnggotaFormPage({
    memberId,
}: {
    memberId: number | null;
}) {
    const { data, error, reload } = useApi<{ data: MemberData }>(
        memberId ? ApiMemberController.show.url(memberId) : null,
    );
    const member = data?.data ?? null;

    if (memberId && !member) {
        return (
            <>
                <Head title="Ubah anggota" />
                {error ? (
                    <HdApiError error={error} onRetry={reload} />
                ) : (
                    <HdApiLoading label="Memuat anggota" />
                )}
            </>
        );
    }

    return (
        <>
            <Head title={member ? 'Ubah anggota' : 'Anggota baru'} />

            <HdPanel
                className="max-w-xl"
                title={member ? `Ubah ${member.name}` : 'Anggota baru'}
                description={
                    member
                        ? 'Nama dan kontak. Nomor, tanggal bergabung, dan status tidak bisa diubah di sini.'
                        : 'Nomor anggota dibuat otomatis. Simpanan pokok dicatat terpisah di buku simpanan.'
                }
            >
                <MemberForm member={member} />
            </HdPanel>
        </>
    );
}

AnggotaFormPage.layout = hdPageLayout([
    { title: 'Anggota', href: MemberController.index() },
    { title: 'Formulir', href: MemberController.index() },
]);
