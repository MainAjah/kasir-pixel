import { Form, Head, Link } from '@inertiajs/react';
import HdButton from '@/components/hd2d/button';
import HdInput from '@/components/hd2d/input';
import { loginDialogLine } from '@/components/hd2d/login-logic';
import { Spinner } from '@/components/ui/spinner';
import {
    HdAuthDialog,
    HdAuthPanel,
    hdAuthLayout,
} from '@/layouts/hd2d/auth-layout';
import { login } from '@/routes';
import { email } from '@/routes/password';

/**
 * Lupa kata sandi (Tahap B6b: HD-2D seperti login B3). Form, rute, dan pesan
 * status tetap milik Fortify; hanya tampilan yang berubah.
 */
export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title="Lupa kata sandi" />

            <Form {...email.form()} className="hd-login__kolom">
                {({ processing, errors }) => {
                    const line = loginDialogLine({
                        processing,
                        errors,
                        status,
                        sapaan: 'Lupa kata sandi? Tulis emailmu, nanti kukirim tautan untuk membuat yang baru.',
                    });

                    return (
                        <>
                            <HdAuthPanel
                                title="Lupa kata sandi"
                                description="Masukkan email akun untuk menerima tautan atur ulang kata sandi."
                            >
                                <HdInput
                                    id="email"
                                    type="email"
                                    name="email"
                                    label="Email"
                                    required
                                    autoComplete="off"
                                    autoFocus
                                    placeholder="nama@contoh.id"
                                    error={errors.email}
                                />

                                <HdButton
                                    submit
                                    size="besar"
                                    block
                                    className="hd-login__tombol"
                                    disabled={processing}
                                    aria-busy={processing || undefined}
                                    data-test="email-password-reset-link-button"
                                >
                                    {processing && (
                                        <Spinner aria-hidden="true" />
                                    )}
                                    Kirim tautan atur ulang
                                </HdButton>

                                <p className="hd-login__keterangan text-center">
                                    Sudah ingat?{' '}
                                    <Link
                                        href={login()}
                                        className="hd-login__tautan"
                                    >
                                        Kembali ke halaman masuk
                                    </Link>
                                </p>
                            </HdAuthPanel>

                            <HdAuthDialog
                                message={line.message}
                                tone={line.tone}
                            />
                        </>
                    );
                }}
            </Form>
        </>
    );
}

ForgotPassword.layout = hdAuthLayout;
