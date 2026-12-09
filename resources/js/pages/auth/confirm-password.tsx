import { Form, Head } from '@inertiajs/react';
import {
    index as confirmOptions,
    store as confirmStore,
} from '@/actions/Laravel/Passkeys/Http/Controllers/PasskeyConfirmationController';
import HdButton from '@/components/hd2d/button';
import HdPasswordInput from '@/components/hd2d/halaman/password-input';
import { loginDialogLine } from '@/components/hd2d/login-logic';
import PasskeyVerify from '@/components/passkey-verify';
import { Spinner } from '@/components/ui/spinner';
import {
    HdAuthDialog,
    HdAuthPanel,
    hdAuthLayout,
} from '@/layouts/hd2d/auth-layout';
import { store } from '@/routes/password/confirm';

/**
 * Konfirmasi kata sandi sebelum bagian yang dilindungi (Tahap B6b: HD-2D
 * seperti login B3). Passkey dan form kata sandi tetap milik Fortify dan
 * Laravel Passkeys.
 */
export default function ConfirmPassword() {
    return (
        <>
            <Head title="Konfirmasi kata sandi" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="hd-login__kolom"
            >
                {({ processing, errors }) => {
                    const line = loginDialogLine({
                        processing,
                        errors,
                        sapaan: 'Bagian ini dijaga. Masukkan kata sandimu dulu, baru kubukakan.',
                    });

                    return (
                        <>
                            <HdAuthPanel
                                title="Konfirmasi kata sandi"
                                description="Bagian ini dilindungi. Konfirmasi kata sandi sebelum melanjutkan."
                            >
                                <HdPasswordInput
                                    id="password"
                                    name="password"
                                    label="Kata sandi"
                                    autoComplete="current-password"
                                    autoFocus
                                    error={errors.password}
                                />

                                <HdButton
                                    submit
                                    size="besar"
                                    block
                                    className="hd-login__tombol"
                                    disabled={processing}
                                    aria-busy={processing || undefined}
                                    data-test="confirm-password-button"
                                >
                                    {processing && (
                                        <Spinner aria-hidden="true" />
                                    )}
                                    Konfirmasi
                                </HdButton>

                                {/* Urutan seperti login B3: pemisah "atau", lalu passkey. */}
                                <div className="hd-login__passkey">
                                    <PasskeyVerify
                                        routes={{
                                            options: confirmOptions(),
                                            submit: confirmStore(),
                                        }}
                                        label="Konfirmasi dengan passkey"
                                        loadingLabel="Memeriksa passkey…"
                                        separator="atau"
                                    />
                                </div>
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

ConfirmPassword.layout = hdAuthLayout;
