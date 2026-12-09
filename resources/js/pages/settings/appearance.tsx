import { Head } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { Monitor, Moon, Sun } from 'lucide-react';
import HdButton from '@/components/hd2d/button';
import HdPanel from '@/components/hd2d/panel';
import type { Appearance as Mode } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';
import { hdSettingsLayout } from '@/layouts/hd2d/settings-layout';
import { edit as editAppearance } from '@/routes/appearance';

const MODES: { value: Mode; icon: LucideIcon; label: string }[] = [
    { value: 'light', icon: Sun, label: 'Terang' },
    { value: 'dark', icon: Moon, label: 'Gelap' },
    { value: 'system', icon: Monitor, label: 'Ikuti sistem' },
];

/**
 * Pengaturan tampilan (Tahap B6: HD-2D, pengganti `appearance-tabs`). Pilihan
 * tetap disimpan seperti sebelumnya; sejak Tahap 5E-1 pilihan itu tidak
 * mengubah warna aplikasi, dan halaman ini mengatakannya.
 */
export default function Appearance() {
    const { appearance, updateAppearance } = useAppearance();

    return (
        <>
            <Head title="Pengaturan tampilan" />

            <HdPanel
                title="Tampilan"
                description="Pilih mode tampilan untuk browser ini."
            >
                <div className="hd-formulir">
                    <div
                        className="flex flex-wrap gap-2"
                        role="group"
                        aria-label="Mode tampilan"
                    >
                        {MODES.map(({ value, icon: Icon, label }) => (
                            <HdButton
                                key={value}
                                variant={
                                    appearance === value ? 'primer' : 'sekunder'
                                }
                                aria-pressed={appearance === value}
                                onClick={() => updateAppearance(value)}
                            >
                                <Icon aria-hidden="true" />
                                {label}
                            </HdButton>
                        ))}
                    </div>
                    <p className="hd-pesan">
                        Pilihan ini disimpan, tetapi belum mengubah warna
                        aplikasi: halaman bertema HD-2D selalu gelap, dan
                        halaman lain selalu terang.
                    </p>
                </div>
            </HdPanel>
        </>
    );
}

Appearance.layout = hdSettingsLayout('Tampilan', editAppearance());
