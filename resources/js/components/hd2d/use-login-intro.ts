import { useEffect, useState } from 'react';
import { introEndMs } from './login-logic';
import type { IntroState } from './login-logic';

/**
 * Animasi masuk halaman login (Tahap B3): berjalan sekali saat halaman dibuka
 * dan selesai sendiri paling lama 1,2 detik. Tombol papan ketik apa saja atau
 * klik/sentuh melewatinya. Ketikan itu tetap sampai ke isian (tidak ditahan).
 * Gerak dikurangi: langsung selesai.
 */
export function useLoginIntro(reducedMotion: boolean): IntroState {
    const [state, setState] = useState<IntroState>('main');

    useEffect(() => {
        if (reducedMotion) {
            return;
        }

        const finish = () => setState('selesai');
        const timer = window.setTimeout(finish, introEndMs());
        const options = { capture: true, once: true } as const;

        window.addEventListener('keydown', finish, options);
        window.addEventListener('pointerdown', finish, options);

        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('keydown', finish, options);
            window.removeEventListener('pointerdown', finish, options);
        };
    }, [reducedMotion]);

    return reducedMotion ? 'selesai' : state;
}
