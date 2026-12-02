import { createInertiaApp } from '@inertiajs/react';
import { HD_COLORS } from '@/components/hd2d/tokens';
import StoreEventBridge from '@/components/store-event-bridge';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
            case name === 'dashboard':
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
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
