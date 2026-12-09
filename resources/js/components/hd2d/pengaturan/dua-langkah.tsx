import { Form } from '@inertiajs/react';
import { OTPInput, REGEXP_ONLY_DIGITS } from 'input-otp';
import type { SlotProps } from 'input-otp';
import { Check, Copy, Eye, EyeOff, RefreshCw, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import HdButton from '@/components/hd2d/button';
import { HdFormErrors } from '@/components/hd2d/halaman/form';
import HdModal from '@/components/hd2d/modal';
import HdPanel from '@/components/hd2d/panel';
import { useClipboard } from '@/hooks/use-clipboard';
import { OTP_MAX_LENGTH, useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import {
    confirm,
    disable,
    enable,
    regenerateRecoveryCodes,
} from '@/routes/two-factor';

export type Props = {
    canManageTwoFactor?: boolean;
    requiresConfirmation?: boolean;
    twoFactorEnabled?: boolean;
};

/** Galat dari Fortify (mis. gagal memuat kode QR), diumumkan `role="alert"`. */
function HdErrorList({ errors }: { errors: string[] }) {
    const messages = Object.fromEntries(
        [...new Set(errors)].map((e, i) => [String(i), e]),
    );

    return <HdFormErrors errors={messages} title="Terjadi kesalahan" />;
}

function SetupStep({
    qrCodeSvg,
    manualSetupKey,
    buttonText,
    onNextStep,
    errors,
}: {
    qrCodeSvg: string | null;
    manualSetupKey: string | null;
    buttonText: string;
    onNextStep: () => void;
    errors: string[];
}) {
    const [copiedText, copy] = useClipboard();
    const copied = manualSetupKey !== null && copiedText === manualSetupKey;

    if (errors.length) {
        return <HdErrorList errors={errors} />;
    }

    return (
        <div className="hd-dua-langkah">
            {/* Kode QR selalu gelap di atas putih agar mudah dipindai. */}
            <div className="hd-dua-langkah__qr">
                {qrCodeSvg ? (
                    <div
                        role="img"
                        aria-label="Kode QR penyiapan verifikasi dua langkah"
                        dangerouslySetInnerHTML={{ __html: qrCodeSvg }}
                    />
                ) : (
                    <p className="hd-pesan" role="status">
                        Memuat kode QR…
                    </p>
                )}
            </div>

            <HdButton block onClick={onNextStep}>
                {buttonText}
            </HdButton>

            <p className="hd-dua-langkah__atau">
                atau masukkan kunci penyiapan secara manual
            </p>

            <div className="hd-kolom">
                {manualSetupKey ? (
                    <>
                        <input
                            type="text"
                            readOnly
                            value={manualSetupKey}
                            aria-label="Kunci penyiapan"
                            className="font-mono"
                        />
                        <button
                            type="button"
                            className="hd-kolom__tombol"
                            aria-label="Salin kunci penyiapan"
                            onClick={() => copy(manualSetupKey)}
                        >
                            {copied ? (
                                <Check aria-hidden="true" />
                            ) : (
                                <Copy aria-hidden="true" />
                            )}
                        </button>
                    </>
                ) : (
                    <span className="hd-pesan" role="status">
                        Memuat kunci…
                    </span>
                )}
            </div>
            <p className="sr-only" role="status">
                {copied ? 'Kunci penyiapan tersalin.' : ''}
            </p>
        </div>
    );
}

/** Satu kotak kode: angka, kursor palsu, dan bingkai emas saat aktif. */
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

function VerificationStep({
    onClose,
    onBack,
}: {
    onClose: () => void;
    onBack: () => void;
}) {
    const [code, setCode] = useState<string>('');

    return (
        <Form
            {...confirm.form()}
            onSuccess={() => onClose()}
            resetOnError
            resetOnSuccess
            className="hd-dua-langkah"
        >
            {({
                processing,
                errors,
            }: {
                processing: boolean;
                errors?: {
                    confirmTwoFactorAuthentication?: { code?: string };
                };
            }) => {
                const error = errors?.confirmTwoFactorAuthentication?.code;

                return (
                    <>
                        <div className="hd-otp">
                            <OTPInput
                                id="otp"
                                name="code"
                                maxLength={OTP_MAX_LENGTH}
                                onChange={setCode}
                                disabled={processing}
                                pattern={REGEXP_ONLY_DIGITS}
                                autoFocus
                                aria-label="Kode verifikasi 6 digit"
                                aria-invalid={error ? true : undefined}
                                aria-describedby={
                                    error ? 'otp-galat' : undefined
                                }
                                containerClassName="hd-otp__baris"
                                render={({ slots }) =>
                                    slots.map((slot, index) => (
                                        <OtpSlot key={index} {...slot} />
                                    ))
                                }
                            />
                            <p
                                id="otp-galat"
                                role="alert"
                                className="hd-pesan hd-pesan--galat"
                            >
                                {error}
                            </p>
                        </div>

                        <div className="hd-formulir__kaki">
                            <HdButton
                                variant="sekunder"
                                onClick={onBack}
                                disabled={processing}
                            >
                                Kembali
                            </HdButton>
                            <HdButton
                                submit
                                disabled={
                                    processing || code.length < OTP_MAX_LENGTH
                                }
                            >
                                Konfirmasi
                            </HdButton>
                        </div>
                    </>
                );
            }}
        </Form>
    );
}

function SetupModal({
    isOpen,
    onClose,
    requiresConfirmation,
    twoFactorEnabled,
    qrCodeSvg,
    manualSetupKey,
    clearSetupData,
    fetchSetupData,
    errors,
}: {
    isOpen: boolean;
    onClose: () => void;
    requiresConfirmation: boolean;
    twoFactorEnabled: boolean;
    qrCodeSvg: string | null;
    manualSetupKey: string | null;
    clearSetupData: () => void;
    fetchSetupData: () => Promise<void>;
    errors: string[];
}) {
    const [showVerificationStep, setShowVerificationStep] = useState(false);

    const modalConfig = useMemo(() => {
        if (twoFactorEnabled) {
            return {
                title: 'Verifikasi dua langkah aktif',
                description:
                    'Verifikasi dua langkah sudah aktif. Pindai kode QR atau masukkan kunci penyiapan di aplikasi autentikator Anda.',
                buttonText: 'Tutup',
            };
        }

        if (showVerificationStep) {
            return {
                title: 'Masukkan kode verifikasi',
                description:
                    'Masukkan kode 6 digit dari aplikasi autentikator Anda.',
                buttonText: 'Lanjut',
            };
        }

        return {
            title: 'Aktifkan verifikasi dua langkah',
            description:
                'Untuk menyelesaikan, pindai kode QR atau masukkan kunci penyiapan di aplikasi autentikator Anda.',
            buttonText: 'Lanjut',
        };
    }, [twoFactorEnabled, showVerificationStep]);

    const resetModalState = useCallback(() => {
        if (twoFactorEnabled) {
            clearSetupData();
        }

        setShowVerificationStep(false);
    }, [clearSetupData, twoFactorEnabled]);

    const handleClose = useCallback(() => {
        resetModalState();
        onClose();
    }, [onClose, resetModalState]);

    const handleModalNextStep = useCallback(() => {
        if (requiresConfirmation) {
            setShowVerificationStep(true);

            return;
        }

        clearSetupData();
        handleClose();
    }, [requiresConfirmation, clearSetupData, handleClose]);

    const fetchSetupDataRef = useRef(fetchSetupData);

    useEffect(() => {
        fetchSetupDataRef.current = fetchSetupData;
    }, [fetchSetupData]);

    useEffect(() => {
        if (isOpen && !qrCodeSvg) {
            void fetchSetupDataRef.current();
        }
    }, [isOpen, qrCodeSvg]);

    return (
        <HdModal
            open={isOpen}
            onOpenChange={(open) => !open && handleClose()}
            title={modalConfig.title}
            description={modalConfig.description}
            className="max-w-md"
        >
            {showVerificationStep ? (
                <VerificationStep
                    onClose={handleClose}
                    onBack={() => setShowVerificationStep(false)}
                />
            ) : (
                <SetupStep
                    qrCodeSvg={qrCodeSvg}
                    manualSetupKey={manualSetupKey}
                    buttonText={modalConfig.buttonText}
                    onNextStep={handleModalNextStep}
                    errors={errors}
                />
            )}
        </HdModal>
    );
}

function RecoveryCodes({
    recoveryCodesList,
    fetchRecoveryCodes,
    errors,
}: {
    recoveryCodesList: string[];
    fetchRecoveryCodes: () => Promise<void>;
    errors: string[];
}) {
    const [visible, setVisible] = useState(false);
    const canRegenerate = recoveryCodesList.length > 0 && visible;

    const toggle = useCallback(async () => {
        if (!visible && !recoveryCodesList.length) {
            await fetchRecoveryCodes();
        }

        setVisible(!visible);
    }, [visible, recoveryCodesList.length, fetchRecoveryCodes]);

    useEffect(() => {
        if (!recoveryCodesList.length) {
            void fetchRecoveryCodes();
        }
    }, [recoveryCodesList.length, fetchRecoveryCodes]);

    return (
        <section
            className="hd-dua-langkah__pemulihan"
            aria-labelledby="kode-pemulihan-judul"
        >
            <h3 id="kode-pemulihan-judul" className="hd-bagian__judul">
                Kode pemulihan 2FA
            </h3>
            <p className="hd-pengantar">
                Kode pemulihan dipakai untuk masuk bila perangkat 2FA hilang.
                Simpan di pengelola kata sandi yang aman.
            </p>

            <div className="hd-formulir__kaki">
                <HdButton
                    variant="sekunder"
                    onClick={toggle}
                    aria-expanded={visible}
                    aria-controls="kode-pemulihan"
                >
                    {visible ? (
                        <EyeOff aria-hidden="true" />
                    ) : (
                        <Eye aria-hidden="true" />
                    )}
                    {visible ? 'Sembunyikan' : 'Lihat'} kode pemulihan
                </HdButton>

                {canRegenerate && (
                    <Form
                        {...regenerateRecoveryCodes.form()}
                        options={{ preserveScroll: true }}
                        onSuccess={fetchRecoveryCodes}
                    >
                        {({ processing }) => (
                            <HdButton
                                variant="sekunder"
                                submit
                                disabled={processing}
                                aria-describedby="kode-pemulihan-peringatan"
                            >
                                <RefreshCw aria-hidden="true" />
                                Buat ulang kode
                            </HdButton>
                        )}
                    </Form>
                )}
            </div>

            <div id="kode-pemulihan" hidden={!visible}>
                {errors.length ? (
                    <HdErrorList errors={errors} />
                ) : (
                    <>
                        {recoveryCodesList.length ? (
                            <ul
                                className="hd-dua-langkah__kode"
                                aria-label="Kode pemulihan"
                            >
                                {recoveryCodesList.map((code) => (
                                    <li key={code}>{code}</li>
                                ))}
                            </ul>
                        ) : (
                            <p className="hd-pesan" role="status">
                                Memuat kode pemulihan…
                            </p>
                        )}
                        <p
                            id="kode-pemulihan-peringatan"
                            className="hd-pesan mt-2"
                        >
                            Tiap kode hanya bisa dipakai sekali dan dihapus
                            setelah dipakai. Bila perlu lebih, tekan Buat ulang
                            kode di atas.
                        </p>
                    </>
                )}
            </div>
        </section>
    );
}

/**
 * Verifikasi dua langkah (Tahap B6: HD-2D, pengganti `manage-two-factor`,
 * `two-factor-setup-modal`, dan `two-factor-recovery-codes`). Alur dan rute
 * Fortify sama; hanya tampilan dan teksnya yang berubah.
 */
export default function HdManageTwoFactor(props: Props) {
    const requiresConfirmation = props.requiresConfirmation ?? false;
    const twoFactorEnabled = props.twoFactorEnabled ?? false;

    const {
        qrCodeSvg,
        hasSetupData,
        manualSetupKey,
        clearSetupData,
        clearTwoFactorAuthData,
        fetchSetupData,
        recoveryCodesList,
        fetchRecoveryCodes,
        errors,
    } = useTwoFactorAuth();
    const [showSetupModal, setShowSetupModal] = useState(false);
    const prevTwoFactorEnabled = useRef(twoFactorEnabled);

    useEffect(() => {
        if (prevTwoFactorEnabled.current && !twoFactorEnabled) {
            clearTwoFactorAuthData();
        }

        prevTwoFactorEnabled.current = twoFactorEnabled;
    }, [twoFactorEnabled, clearTwoFactorAuthData]);

    if (!(props.canManageTwoFactor ?? false)) {
        return null;
    }

    return (
        <HdPanel
            title="Verifikasi dua langkah"
            description="Kelola verifikasi dua langkah (2FA) untuk akun Anda."
        >
            <div className="hd-formulir">
                {twoFactorEnabled ? (
                    <>
                        <p className="hd-pengantar">
                            Saat masuk, Anda akan diminta kode acak dari
                            aplikasi autentikator (TOTP) di ponsel Anda.
                        </p>

                        <Form {...disable.form()}>
                            {({ processing }) => (
                                <HdButton
                                    variant="sekunder"
                                    submit
                                    disabled={processing}
                                >
                                    Matikan 2FA
                                </HdButton>
                            )}
                        </Form>

                        <RecoveryCodes
                            recoveryCodesList={recoveryCodesList}
                            fetchRecoveryCodes={fetchRecoveryCodes}
                            errors={errors}
                        />
                    </>
                ) : (
                    <>
                        <p className="hd-pengantar">
                            Bila verifikasi dua langkah aktif, Anda akan diminta
                            kode saat masuk. Kode itu diambil dari aplikasi
                            autentikator (TOTP) di ponsel Anda.
                        </p>

                        <div>
                            {hasSetupData ? (
                                <HdButton
                                    onClick={() => setShowSetupModal(true)}
                                >
                                    <ShieldCheck aria-hidden="true" />
                                    Lanjutkan penyiapan
                                </HdButton>
                            ) : (
                                <Form
                                    {...enable.form()}
                                    onSuccess={() => setShowSetupModal(true)}
                                >
                                    {({ processing }) => (
                                        <HdButton submit disabled={processing}>
                                            Aktifkan 2FA
                                        </HdButton>
                                    )}
                                </Form>
                            )}
                        </div>
                    </>
                )}
            </div>

            <SetupModal
                isOpen={showSetupModal}
                onClose={() => setShowSetupModal(false)}
                requiresConfirmation={requiresConfirmation}
                twoFactorEnabled={twoFactorEnabled}
                qrCodeSvg={qrCodeSvg}
                manualSetupKey={manualSetupKey}
                clearSetupData={clearSetupData}
                fetchSetupData={fetchSetupData}
                errors={errors}
            />
        </HdPanel>
    );
}
