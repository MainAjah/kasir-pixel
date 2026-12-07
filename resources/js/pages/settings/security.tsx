import { Form, Head } from '@inertiajs/react';
import { useRef } from 'react';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import HdButton from '@/components/hd2d/button';
import { HdFormErrors } from '@/components/hd2d/halaman/form';
import HdPasswordInput from '@/components/hd2d/halaman/password-input';
import HdPanel from '@/components/hd2d/panel';
import type { Props as ManageTwoFactorProps } from '@/components/hd2d/pengaturan/dua-langkah';
import HdManageTwoFactor from '@/components/hd2d/pengaturan/dua-langkah';
import type { Props as ManagePasskeysProps } from '@/components/hd2d/pengaturan/passkey';
import HdManagePasskeys from '@/components/hd2d/pengaturan/passkey';
import { hdSettingsLayout } from '@/layouts/hd2d/settings-layout';
import { edit } from '@/routes/security';

// oxfmt-ignore
type Props = {
    passwordRules: string;
} & ManagePasskeysProps &
    ManageTwoFactorProps;

/**
 * Pengaturan keamanan (Tahap B6: HD-2D): ubah kata sandi, verifikasi dua
 * langkah, dan passkey. Rute, aturan, dan alur Fortify tetap.
 */
export default function Security(props: Props) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    return (
        <>
            <Head title="Pengaturan keamanan" />

            <HdPanel
                title="Ubah kata sandi"
                description="Pakai kata sandi yang panjang dan acak agar akun tetap aman."
            >
                <Form
                    {...SecurityController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    resetOnError={[
                        'password',
                        'password_confirmation',
                        'current_password',
                    ]}
                    resetOnSuccess
                    onError={(errors) => {
                        if (errors.password) {
                            passwordInput.current?.focus();
                        }

                        if (errors.current_password) {
                            currentPasswordInput.current?.focus();
                        }
                    }}
                    className="hd-formulir"
                >
                    {({ errors, processing }) => (
                        <>
                            <HdPasswordInput
                                id="current_password"
                                ref={currentPasswordInput}
                                name="current_password"
                                label="Kata sandi sekarang"
                                autoComplete="current-password"
                                error={errors.current_password}
                            />

                            <HdPasswordInput
                                id="password"
                                ref={passwordInput}
                                name="password"
                                label="Kata sandi baru"
                                autoComplete="new-password"
                                passwordrules={props.passwordRules}
                                error={errors.password}
                            />

                            <HdPasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                label="Ulangi kata sandi baru"
                                autoComplete="new-password"
                                passwordrules={props.passwordRules}
                                error={errors.password_confirmation}
                            />

                            <HdFormErrors errors={errors} />

                            <div className="hd-formulir__kaki">
                                <HdButton
                                    submit
                                    disabled={processing}
                                    data-test="update-password-button"
                                >
                                    Simpan
                                </HdButton>
                            </div>
                        </>
                    )}
                </Form>
            </HdPanel>

            <HdManageTwoFactor
                canManageTwoFactor={props.canManageTwoFactor}
                requiresConfirmation={props.requiresConfirmation}
                twoFactorEnabled={props.twoFactorEnabled}
            />

            <HdManagePasskeys
                canManagePasskeys={props.canManagePasskeys}
                passkeys={props.passkeys}
            />
        </>
    );
}

Security.layout = hdSettingsLayout('Keamanan', edit());
