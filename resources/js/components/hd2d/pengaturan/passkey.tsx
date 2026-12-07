import { router } from '@inertiajs/react';
import { usePasskeyRegister } from '@laravel/passkeys/react';
import { KeyRound, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { destroy } from '@/actions/Laravel/Passkeys/Http/Controllers/PasskeyRegistrationController';
import HdButton from '@/components/hd2d/button';
import HdInput from '@/components/hd2d/input';
import HdModal from '@/components/hd2d/modal';
import HdPanel from '@/components/hd2d/panel';
import type { Passkey } from '@/types/auth';

export type Props = {
    canManagePasskeys?: boolean;
    passkeys?: Passkey[];
};

function PasskeyItem({
    passkey,
    onDelete,
}: {
    passkey: Passkey;
    onDelete: (id: number, onError: () => void) => void;
}) {
    const [open, setOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    return (
        <li className="hd-passkey">
            <span className="hd-passkey__ikon" aria-hidden="true">
                <KeyRound />
            </span>
            <div className="min-w-0 flex-1">
                <p className="hd-passkey__nama">
                    {passkey.name}
                    {passkey.authenticator && (
                        <span className="hd-passkey__jenis">
                            {passkey.authenticator}
                        </span>
                    )}
                </p>
                <p className="hd-pesan">
                    Ditambahkan {passkey.created_at_diff}
                    {passkey.last_used_at_diff && (
                        <> · terakhir dipakai {passkey.last_used_at_diff}</>
                    )}
                </p>
            </div>
            <button
                type="button"
                className="hd-tombol-ikon"
                aria-label={`Hapus passkey ${passkey.name}`}
                title="Hapus"
                onClick={() => setOpen(true)}
            >
                <Trash2 aria-hidden="true" />
            </button>

            <HdModal
                open={open}
                onOpenChange={setOpen}
                title="Hapus passkey"
                description={`Yakin menghapus passkey "${passkey.name}"? Anda tidak bisa lagi memakainya untuk masuk.`}
                className="max-w-md"
                footer={
                    <>
                        <HdButton
                            variant="sekunder"
                            onClick={() => setOpen(false)}
                        >
                            Batal
                        </HdButton>
                        <HdButton
                            disabled={deleting}
                            onClick={() => {
                                setDeleting(true);
                                onDelete(passkey.id, () => setDeleting(false));
                            }}
                        >
                            {deleting ? 'Menghapus…' : 'Hapus passkey'}
                        </HdButton>
                    </>
                }
            />
        </li>
    );
}

/** Nama bawaan passkey dari browser dan sistem operasi, mis. "Chrome di Windows". */
function defaultName(): string {
    const ua = navigator.userAgent;
    const browser = [
        { pattern: /Edg|Edge/, name: 'Edge' },
        { pattern: /OPR|Opera|OPiOS/, name: 'Opera' },
        { pattern: /Firefox|FxiOS/, name: 'Firefox' },
        { pattern: /Chrome|CriOS/, name: 'Chrome' },
        { pattern: /Safari/, name: 'Safari' },
    ].find(({ pattern }) => pattern.test(ua))?.name;
    const os = [
        { pattern: /iPhone/, name: 'iPhone' },
        { pattern: /iPad|Macintosh(?=.*Mobile)/, name: 'iPad' },
        { pattern: /Android/, name: 'Android' },
        { pattern: /Mac/, name: 'Mac' },
        { pattern: /Windows/, name: 'Windows' },
    ].find(({ pattern }) => pattern.test(ua))?.name;

    return [browser, os].filter(Boolean).join(' di ') || '';
}

function PasskeyRegistration({ onSuccess }: { onSuccess: () => void }) {
    const [name, setName] = useState(defaultName);
    const [showForm, setShowForm] = useState(false);
    const { register, isLoading, error, isSupported } = usePasskeyRegister({
        onSuccess: () => {
            setName('');
            setShowForm(false);
            onSuccess();
        },
    });

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            return;
        }

        await register(name);
    };

    if (!isSupported) {
        return <p className="hd-pesan">Browser ini tidak mendukung passkey.</p>;
    }

    if (!showForm) {
        return (
            <div>
                <HdButton variant="sekunder" onClick={() => setShowForm(true)}>
                    Tambah passkey
                </HdButton>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="hd-formulir hd-passkey-baru">
            <HdInput
                id="passkey-name"
                label="Nama passkey"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="mis. Laptop kasir, HP"
                hint="Nama membantu Anda mengenali passkey ini nanti."
                error={error ?? undefined}
                autoFocus
            />
            <p role="alert" className="sr-only">
                {error}
            </p>

            <div className="hd-formulir__kaki">
                <HdButton submit disabled={isLoading || !name.trim()}>
                    {isLoading ? 'Mendaftarkan…' : 'Daftarkan passkey'}
                </HdButton>
                <HdButton
                    variant="sekunder"
                    onClick={() => {
                        setShowForm(false);
                        setName('');
                    }}
                >
                    Batal
                </HdButton>
            </div>
        </form>
    );
}

/**
 * Passkey (Tahap B6: HD-2D, pengganti `manage-passkeys`, `passkey-item`, dan
 * `passkey-register`). Daftar, hapus dengan konfirmasi, dan pendaftaran lewat
 * `@laravel/passkeys` sama seperti sebelumnya; hanya tampilan dan teksnya.
 */
export default function HdManagePasskeys(props: Props) {
    const passkeys = props.passkeys ?? [];

    if (!(props.canManagePasskeys ?? false)) {
        return null;
    }

    return (
        <HdPanel
            title="Passkey"
            description="Kelola passkey untuk masuk tanpa kata sandi."
        >
            <div className="hd-formulir">
                {passkeys.length > 0 ? (
                    <ul className="hd-passkey-daftar" aria-label="Passkey Anda">
                        {passkeys.map((passkey) => (
                            <PasskeyItem
                                key={passkey.id}
                                passkey={passkey}
                                onDelete={(id, onError) =>
                                    router.delete(destroy.url(id), {
                                        preserveScroll: true,
                                        onError,
                                    })
                                }
                            />
                        ))}
                    </ul>
                ) : (
                    <div className="hd-passkey-kosong">
                        <p className="font-semibold">Belum ada passkey</p>
                        <p className="hd-pesan">
                            Tambahkan passkey untuk masuk tanpa kata sandi.
                        </p>
                    </div>
                )}

                <PasskeyRegistration onSuccess={() => router.reload()} />
            </div>
        </HdPanel>
    );
}
