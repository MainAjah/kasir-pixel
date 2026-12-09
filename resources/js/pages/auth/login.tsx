import { Form, Head, Link, usePage } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import HdButton from '@/components/hd2d/button';
import HdInput from '@/components/hd2d/input';
import { LOGIN_TEXT, loginDialogLine } from '@/components/hd2d/login-logic';
import HdPanel from '@/components/hd2d/panel';
import HdSceneBackdrop from '@/components/hd2d/scene-backdrop';
import type { BackdropStatus } from '@/components/hd2d/scene-backdrop';
import HdShopkeeperDialog from '@/components/hd2d/shopkeeper-dialog';
import { useLoginIntro } from '@/components/hd2d/use-login-intro';
import { useReducedMotion } from '@/components/hd2d/use-reduced-motion';
import PasskeyVerify from '@/components/passkey-verify';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import '../../../css/hd2d-login.css';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

/** Concept art senja (Tahap A), latar statis bila adegan 3D tidak bisa jalan. */
const LATAR_CADANGAN = '/assets/hd2d/latar/konsep-senja.png';

/**
 * Halaman login HD-2D (Tahap B3). Hanya tampilan yang berubah: form, nama
 * isian, validasi, batas percobaan, pesan galat, dan pengalihan tetap milik
 * Fortify. Adegan toko senja (HD2DScene) menjadi latar; three.js hanya dimuat
 * halaman ini lewat import(). Galat diucapkan penjaga toko di kotak dialog.
 */
export default function Login({ status, canResetPassword }: Props) {
    const { name } = usePage().props;
    const reducedMotion = useReducedMotion();
    const intro = useLoginIntro(reducedMotion);
    const [sceneStatus, setSceneStatus] = useState<BackdropStatus>('memuat');
    const [showPassword, setShowPassword] = useState(false);
    const sceneFailed = sceneStatus !== 'memuat' && sceneStatus !== 'siap';

    return (
        <div className="hd-akar hd-login" data-intro={intro}>
            <Head title={LOGIN_TEXT.judulHalaman} />

            <div className="hd-login__adegan" aria-hidden="true">
                <HdSceneBackdrop onStatus={setSceneStatus} />
                {sceneFailed && (
                    <img
                        src={LATAR_CADANGAN}
                        alt=""
                        className="hd-login__cadangan"
                        decoding="async"
                    />
                )}
                <div className="hd-login__tirai" />
            </div>

            <main className="hd-login__isi">
                <Form
                    {...store.form()}
                    resetOnSuccess={['password']}
                    className="hd-login__kolom"
                >
                    {({ processing, errors }) => {
                        const line = loginDialogLine({
                            processing,
                            errors,
                            status,
                        });

                        return (
                            <>
                                <HdPanel
                                    className="hd-login__panel"
                                    aria-labelledby="login-judul"
                                >
                                    <header className="hd-login__kepala">
                                        <h1
                                            id="login-judul"
                                            className="hd-judul hd-login__judul"
                                        >
                                            {name}
                                        </h1>
                                        <p className="hd-login__keterangan">
                                            {LOGIN_TEXT.keterangan}
                                        </p>
                                    </header>

                                    <div className="hd-login__isian">
                                        <HdInput
                                            id="email"
                                            type="email"
                                            name="email"
                                            label="Email"
                                            required
                                            autoFocus
                                            autoComplete="email"
                                            placeholder="nama@contoh.id"
                                            aria-invalid={
                                                errors.email ? true : undefined
                                            }
                                            aria-describedby={
                                                errors.email
                                                    ? 'login-galat-email'
                                                    : undefined
                                            }
                                        />

                                        <div className="hd-login__sandi">
                                            <HdInput
                                                id="password"
                                                type={
                                                    showPassword
                                                        ? 'text'
                                                        : 'password'
                                                }
                                                name="password"
                                                label="Kata sandi"
                                                required
                                                autoComplete="current-password"
                                                placeholder="Kata sandi"
                                                aria-invalid={
                                                    errors.password
                                                        ? true
                                                        : undefined
                                                }
                                                aria-describedby={
                                                    errors.password
                                                        ? 'login-galat-sandi'
                                                        : undefined
                                                }
                                            />
                                            <button
                                                type="button"
                                                className="hd-login__lihat"
                                                aria-label="Tampilkan kata sandi"
                                                aria-pressed={showPassword}
                                                aria-controls="password"
                                                onClick={() =>
                                                    setShowPassword(
                                                        (shown) => !shown,
                                                    )
                                                }
                                            >
                                                {showPassword ? (
                                                    <EyeOff aria-hidden="true" />
                                                ) : (
                                                    <Eye aria-hidden="true" />
                                                )}
                                            </button>
                                        </div>

                                        <div className="hd-login__baris">
                                            <label
                                                className="hd-login__ingat"
                                                htmlFor="remember"
                                            >
                                                <input
                                                    type="checkbox"
                                                    id="remember"
                                                    name="remember"
                                                    className="hd-login__centang"
                                                />
                                                Ingat saya
                                            </label>
                                            {canResetPassword && (
                                                <Link
                                                    href={request()}
                                                    className="hd-login__tautan"
                                                >
                                                    Lupa kata sandi?
                                                </Link>
                                            )}
                                        </div>

                                        <HdButton
                                            submit
                                            size="besar"
                                            block
                                            className="hd-login__tombol"
                                            disabled={processing}
                                            aria-busy={processing || undefined}
                                            data-test="login-button"
                                        >
                                            {processing && (
                                                <Spinner aria-hidden="true" />
                                            )}
                                            {processing
                                                ? LOGIN_TEXT.tombolMemuat
                                                : LOGIN_TEXT.tombol}
                                        </HdButton>
                                    </div>

                                    <div className="hd-login__passkey">
                                        <PasskeyVerify
                                            label="Masuk dengan passkey"
                                            loadingLabel="Memeriksa passkey…"
                                            separator="atau"
                                        />
                                    </div>

                                    {/* Untuk aria-describedby isian; terlihat di dialog. */}
                                    <span id="login-galat-email" hidden>
                                        {errors.email}
                                    </span>
                                    <span id="login-galat-sandi" hidden>
                                        {errors.password}
                                    </span>
                                </HdPanel>

                                <HdShopkeeperDialog
                                    className="hd-login__dialog"
                                    message={line.message}
                                    tone={line.tone}
                                />
                            </>
                        );
                    }}
                </Form>
            </main>
        </div>
    );
}

// Layar penuh tanpa tata letak auth bawaan: adegan adalah latar halaman ini.
Login.layout = (page: ReactNode) => <>{page}</>;
