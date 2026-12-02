import { Head } from '@inertiajs/react';
import ApiMemberController from '@/actions/App/Http/Controllers/Api/Members/MemberController';
import MemberController from '@/actions/App/Http/Controllers/Members/MemberController';
import { ApiErrorPanel, ApiLoading } from '@/components/api-status';
import Heading from '@/components/heading';
import MemberForm from '@/components/members/member-form';
import { useApi } from '@/hooks/use-api';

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
 * `GET /api/v1/anggota/{id}`, simpan lewat REST API.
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
            <div className="p-4">
                <Head title="Ubah anggota" />
                {error ? (
                    <ApiErrorPanel error={error} onRetry={reload} />
                ) : (
                    <ApiLoading label="Memuat anggota" />
                )}
            </div>
        );
    }

    return (
        <>
            <Head title={member ? 'Ubah anggota' : 'Anggota baru'} />

            <div className="space-y-6 p-4">
                <Heading
                    title={member ? `Ubah ${member.name}` : 'Anggota baru'}
                    description={
                        member
                            ? 'Nama dan kontak. Nomor, tanggal bergabung, dan status tidak bisa diubah di sini.'
                            : 'Nomor anggota dibuat otomatis. Simpanan pokok dicatat terpisah di buku simpanan.'
                    }
                />
                <MemberForm member={member} />
            </div>
        </>
    );
}

AnggotaFormPage.layout = {
    breadcrumbs: [
        { title: 'Anggota', href: MemberController.index() },
        { title: 'Formulir', href: MemberController.index() },
    ],
};
