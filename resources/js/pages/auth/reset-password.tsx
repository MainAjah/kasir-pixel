import { Form, Head } from '@inertiajs/react';
import HdButton from '@/components/hd2d/button';
import HdPasswordInput from '@/components/hd2d/halaman/password-input';
import HdInput from '@/components/hd2d/input';
import { loginDialogLine } from '@/components/hd2d/login-logic';
import { Spinner } from '@/components/ui/spinner';
import {
    HdAuthDialog,
    HdAuthPanel,
    hdAuthLayout,
} from '@/layouts/hd2d/auth-layout';
import { update } from '@/routes/password';

type Props = {
    token: string;
    email: string;
    passwordRules: string;
};

/**
 * Atur ulang kata sandi (Tahap B6b: HD-2D seperti login B3). Isian, token,
 * aturan kata sandi, dan validasi tetap milik Fortify.
 */
export default function ResetPassword({ token, email, passwordRules }: Props) {
    return (
        <>
            <Head title="Atur ulang kata sandi" />

            <Form
                {...update.form()}
                transform={(data) => ({ ...data, token, email })}
                resetOnSuccess={['password', 'password_confirmation']}
                className="hd-login__kolom"
            >
                {({ processing, errors }) => {
                    const line = loginDialogLine({
                        processing,
                        errors,
                        sapaan: 'Buat kata sandi baru, lalu ulangi sekali lagi supaya tidak salah ketik.',
                    });

                    return (
                        <>
                            <HdAuthPanel
                                title="Atur ulang kata sandi"
                                description="Buat kata sandi baru untuk akun ini."
                            >
                                <HdInput
                                    id="email"
                                    type="email"
                                    name="email"
                                    label="Email"
                                    autoComplete="email"
                                    value={email}
                                    readOnly
                                    error={errors.email}
                                />

                                <HdPasswordInput
                                    id="password"
                                    name="password"
                                    label="Kata sandi baru"
                                    autoComplete="new-password"
                                    autoFocus
                                    passwordrules={passwordRules}
                                    error={errors.password}
                                />

                                <HdPasswordInput
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    label="Ulangi kata sandi baru"
                                    autoComplete="new-password"
                                    passwordrules={passwordRules}
                                    error={errors.password_confirmation}
                                />

                                <HdButton
                                    submit
                                    size="besar"
                                    block
                                    className="hd-login__tombol"
                                    disabled={processing}
                                    aria-busy={processing || undefined}
                                    data-test="reset-password-button"
                                >
                                    {processing && (
                                        <Spinner aria-hidden="true" />
                                    )}
                                    Simpan kata sandi
                                </HdButton>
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

ResetPassword.layout = hdAuthLayout;
