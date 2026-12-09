import { Form, Head } from '@inertiajs/react';
import { OTPInput, REGEXP_ONLY_DIGITS } from 'input-otp';
import type { SlotProps } from 'input-otp';
import { useState } from 'react';
import HdButton from '@/components/hd2d/button';
import HdInput from '@/components/hd2d/input';
import { loginDialogLine } from '@/components/hd2d/login-logic';
import { OTP_MAX_LENGTH } from '@/hooks/use-two-factor-auth';
import {
    HdAuthDialog,
    HdAuthPanel,
    hdAuthLayout,
} from '@/layouts/hd2d/auth-layout';
import { store } from '@/routes/two-factor/login';

const TEKS = {
    kode: {
        judul: 'Kode autentikasi',
        keterangan: 'Masukkan kode dari aplikasi autentikator di ponselmu.',
        sapaan: 'Satu langkah lagi. Ketik enam angka dari aplikasi autentikatormu.',
        ganti: 'Masuk dengan kode pemulihan',
    },
    pemulihan: {
        judul: 'Kode pemulihan',
        keterangan:
            'Masukkan salah satu kode pemulihan darurat untuk membuka akunmu.',
        sapaan: 'Tidak pegang ponsel? Pakai salah satu kode pemulihan yang dulu kamu simpan.',
        ganti: 'Masuk dengan kode autentikasi',
    },
} as const;

/** Satu kotak kode, sama dengan kotak di pengaturan dua langkah (B6). */
function OtpSlot({ char, hasFakeCaret, isActive }: SlotProps) {
    return (
        <div className="hd-otp__kotak" data-aktif={isActive ? '' : undefined}>
            {char}
            {hasFakeCaret && (
                <span className="hd-otp__kursor" aria-hidden="true" />
            )}
        </div>
    );
}

/**
 * Tantangan dua langkah saat masuk (Tahap B6b: HD-2D seperti login B3).
 * Kode, kode pemulihan, dan pemeriksaannya tetap milik Fortify.
 */
export default function TwoFactorChallenge() {
    const [showRecoveryInput, setShowRecoveryInput] = useState(false);
    const [code, setCode] = useState('');
    const teks = showRecoveryInput ? TEKS.pemulihan : TEKS.kode;

    const toggleRecoveryMode = (clearErrors: () => void): void => {
        setShowRecoveryInput(!showRecoveryInput);
        clearErrors();
        setCode('');
    };

    return (
        <>
            <Head title="Verifikasi dua langkah" />

            <Form
                {...store.form()}
                className="hd-login__kolom"
                resetOnError
                resetOnSuccess={!showRecoveryInput}
            >
                {({ errors, processing, clearErrors }) => {
                    const line = loginDialogLine({
                        processing,
                        errors,
                        sapaan: teks.sapaan,
                    });

                    return (
                        <>
                            <HdAuthPanel
                                title={teks.judul}
                                description={teks.keterangan}
                            >
                                {showRecoveryInput ? (
                                    <HdInput
                                        id="recovery_code"
                                        name="recovery_code"
                                        type="text"
                                        label="Kode pemulihan"
                                        autoComplete="off"
                                        autoFocus
                                        required
                                        error={errors.recovery_code}
                                    />
                                ) : (
                                    <div className="hd-otp">
                                        <OTPInput
                                            id="code"
                                            name="code"
                                            maxLength={OTP_MAX_LENGTH}
                                            value={code}
                                            onChange={setCode}
                                            disabled={processing}
                                            pattern={REGEXP_ONLY_DIGITS}
                                            autoFocus
                                            autoComplete="one-time-code"
                                            aria-label={`Kode autentikasi ${OTP_MAX_LENGTH} angka`}
                                            aria-invalid={
                                                errors.code ? true : undefined
                                            }
                                            aria-describedby={
                                                errors.code
                                                    ? 'code-galat'
                                                    : undefined
                                            }
                                            containerClassName="hd-otp__baris"
                                            render={({ slots }) =>
                                                slots.map((slot, index) => (
                                                    <OtpSlot
                                                        key={index}
                                                        {...slot}
                                                    />
                                                ))
                                            }
                                        />
                                        {errors.code && (
                                            <p
                                                id="code-galat"
                                                className="hd-pesan hd-pesan--galat"
                                            >
                                                {errors.code}
                                            </p>
                                        )}
                                    </div>
                                )}

                                <HdButton
                                    submit
                                    size="besar"
                                    block
                                    className="hd-login__tombol"
                                    disabled={processing}
                                    aria-busy={processing || undefined}
                                >
                                    Lanjutkan
                                </HdButton>

                                <p className="text-center">
                                    <button
                                        type="button"
                                        className="hd-login__tautan"
                                        onClick={() =>
                                            toggleRecoveryMode(clearErrors)
                                        }
                                    >
                                        {teks.ganti}
                                    </button>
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

TwoFactorChallenge.layout = hdAuthLayout;
