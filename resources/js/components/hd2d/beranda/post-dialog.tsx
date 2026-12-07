import { Link } from '@inertiajs/react';
import type { KeyboardEvent } from 'react';
import BigPortrait from '@/components/beranda/big-portrait';
import HdModal from '@/components/hd2d/modal';
import type { PostDialog } from './use-post-dialog';

/** Panah atas dan bawah memindah fokus antarpilihan (selain Tab), seperti dulu. */
function moveFocus(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
        return;
    }

    const items = [
        ...event.currentTarget.querySelectorAll<HTMLElement>('[data-option]'),
    ];
    const index = items.indexOf(document.activeElement as HTMLElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const next = items[(index + step + items.length) % items.length];

    event.preventDefault();
    next?.focus();
}

/**
 * Petugas pos menyapa (Tahap B6): potret yang sama diperbesar, tanpa ekspresi
 * tambahan, dengan pilihan fitur dari server. Modal HD-2D: fokus terkunci,
 * fokus awal di pilihan pertama, Esc menutup, fokus kembali ke tombol pos.
 */
export default function PostDialogView({
    dialog,
    onClose,
}: {
    dialog: PostDialog | null;
    onClose: () => void;
}) {
    const post = dialog?.post;

    return (
        <HdModal
            open={dialog !== null}
            onOpenChange={(open) => !open && onClose()}
            title={post?.guardName ?? ''}
            description={post ? `“${post.greeting}”` : undefined}
            className="hd-pos-dialog"
            initialFocus="[data-option]"
        >
            {dialog && post && (
                <div className="hd-pos-dialog__isi">
                    <div className="hd-pos-dialog__potret" aria-hidden="true">
                        <BigPortrait
                            post={post.key}
                            size={150}
                            capHeight={190}
                        />
                    </div>
                    <ul
                        className="hd-pos-dialog__pilihan"
                        aria-label={`Pilihan pos ${post.title}`}
                        onKeyDown={moveFocus}
                    >
                        {dialog.options.map((option) => (
                            <li key={option.label}>
                                {option.href ? (
                                    <Link
                                        href={option.href}
                                        data-option
                                        className="hd-pilihan"
                                    >
                                        <span
                                            className="hd-pilihan__berlian"
                                            aria-hidden="true"
                                        />
                                        {option.label}
                                    </Link>
                                ) : (
                                    <button
                                        type="button"
                                        data-option
                                        aria-disabled="true"
                                        className="hd-pilihan"
                                        data-nonaktif=""
                                    >
                                        <span>{option.label}</span>
                                        <span className="hd-pilihan__catatan">
                                            {option.note ?? 'segera hadir'}
                                        </span>
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </HdModal>
    );
}
