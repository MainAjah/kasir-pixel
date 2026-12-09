import { createInertiaApp } from '@inertiajs/react';
import { HD_COLORS } from '@/components/hd2d/tokens';
import StoreEventBridge from '@/components/store-event-bridge';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

/*
 * Tanpa tata letak bawaan (Tahap B6b): tiap halaman memasang kerangkanya
 * sendiri lewat `Halaman.layout` (hdPageLayout, hdAuthLayout, atau layar
 * penuh untuk login dan Beranda). Menu samping kopi lama sudah dihapus.
 */
void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
                <StoreEventBridge />
            </TooltipProvider>
        );
    },
    // Bilah kemajuan antarhalaman: emas tema HD-2D (--hd-emas), untuk semua halaman.
    progress: {
        color: HD_COLORS.emas,
    },
});

// This will set light / dark mode on load...
initializeTheme();
