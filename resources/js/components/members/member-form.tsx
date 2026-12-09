import { Link, router } from '@inertiajs/react';
import ApiMemberController from '@/actions/App/Http/Controllers/Api/Members/MemberController';
import MemberController from '@/actions/App/Http/Controllers/Members/MemberController';
import HdButton from '@/components/hd2d/button';
import { HdFormErrors } from '@/components/hd2d/halaman/form';
import HdInput from '@/components/hd2d/input';
import { useApiForm } from '@/hooks/use-api-form';

type MemberData = {
    id: number;
    number: string;
    name: string;
    phone: string | null;
    address: string | null;
    joined_at: string;
};

/**
 * Form buat dan ubah anggota. Nomor dan status tidak bisa diisi dari sini.
 * Tahap 11D: simpan lewat `POST`/`PUT /api/v1/anggota`, lalu buka buku simpanannya.
 * Tahap B6b: isian HD-2D, galat juga diringkas lewat `role="alert"`.
 */
export default function MemberForm({ member }: { member: MemberData | null }) {
    const form = useApiForm({
        name: member?.name ?? '',
        phone: member?.phone ?? '',
        address: member?.address ?? '',
        joined_at: member?.joined_at ?? '',
    });

    return (
        <form
            className="hd-formulir"
            onSubmit={(e) => {
                e.preventDefault();
                void form.submit<{ data: { id: number } }>(
                    member ? 'PUT' : 'POST',
                    member
                        ? ApiMemberController.update.url(member.id)
                        : ApiMemberController.store.url(),
                    {
                        onSuccess: (body) =>
                            router.visit(
                                MemberController.show.url(body.data.id),
                            ),
                    },
                );
            }}
        >
            {member && (
                <p className="hd-pengantar">
                    Nomor anggota{' '}
                    <span className="font-mono">{member.number}</span> tidak
                    bisa diubah.
                </p>
            )}

            <HdInput
                id="name"
                label="Nama"
                autoFocus
                value={form.data.name}
                error={form.errors.name}
                onChange={(e) => form.setData('name', e.target.value)}
            />
            <div className="hd-formulir__baris">
                <HdInput
                    id="phone"
                    label="Telepon"
                    value={form.data.phone}
                    error={form.errors.phone}
                    onChange={(e) => form.setData('phone', e.target.value)}
                />
                {!member && (
                    <HdInput
                        id="joined_at"
                        type="date"
                        label="Tanggal bergabung"
                        hint="Kosongkan untuk hari ini."
                        value={form.data.joined_at}
                        error={form.errors.joined_at}
                        onChange={(e) =>
                            form.setData('joined_at', e.target.value)
                        }
                    />
                )}
            </div>
            <HdInput
                id="address"
                label="Alamat"
                value={form.data.address}
                error={form.errors.address}
                onChange={(e) => form.setData('address', e.target.value)}
            />

            <HdFormErrors errors={form.errors} />

            <div className="hd-formulir__kaki">
                <HdButton submit disabled={form.processing}>
                    Simpan
                </HdButton>
                <Link
                    href={
                        member
                            ? MemberController.show(member.id)
                            : MemberController.index()
                    }
                    className="hd-tombol hd-tombol--sekunder"
                >
                    Batal
                </Link>
            </div>
        </form>
    );
}
