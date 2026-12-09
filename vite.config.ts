import inertia from '@inertiajs/vite';
import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { bunny, google } from 'laravel-vite-plugin/fonts';
import { defineConfig, lazyPlugins } from 'vite-plus';

export default defineConfig({
    plugins: lazyPlugins(() => [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            refresh: true,
            fonts: [
                bunny('Instrument Sans', {
                    weights: [400, 500, 600],
                }),
                // Tema HD-2D (izin pemilik, Google Fonts): judul Cinzel, isi Spectral.
                // Tidak dipreload karena baru dipakai halaman HD-2D.
                google('Cinzel', {
                    weights: [400, 600, 700],
                    preload: false,
                    optimizedFallbacks: false,
                }),
                google('Spectral', {
                    weights: [400, 600],
                    styles: ['normal', 'italic'],
                    preload: false,
                    optimizedFallbacks: false,
                }),
            ],
        }),
        inertia(),
        react(),
        babel({
            presets: [reactCompilerPreset()],
        }),
        tailwindcss(),
        wayfinder({
            formVariants: true,
        }),
    ]),
    server: {
        watch: {
            ignored: [
                '**/.agents/**',
                '**/.claude/**',
                '**/.cursor/**',
                '**/.junie/**',
                '**/vendor/**',
            ],
        },
    },
    // Tes logika murni diorama (Vitest bawaan vite-plus, `npx vp test`).
    test: {
        include: ['resources/js/**/*.test.ts'],
        environment: 'node',
    },
    lint: {
        ignorePatterns: [
            // Skrip rujukan di docs/ dan folder kerja lokal bukan kode aplikasi.
            'docs/**',
            'tmp/**',
            '.playwright-mcp/**',
            'vendor/**',
            'node_modules/**',
            'public/**',
            'bootstrap/ssr/**',
            'tailwind.config.js',
            'resources/js/actions/**',
            'resources/js/components/ui/*',
            'resources/js/routes/**',
            'resources/js/wayfinder/**',
        ],
        options: {
            denyWarnings: true,
            typeAware: true,
        },
    },
    fmt: {
        printWidth: 80,
        tabWidth: 4,
        singleQuote: true,
        semi: true,
        singleAttributePerLine: false,
        htmlWhitespaceSensitivity: 'css',
        // Dokumen markdown dan bahan rujukan di docs/ ditulis tangan dan tidak
        // diformat ulang (PROGRESS.md tidak boleh diformat vp). Folder kerja
        // lokal yang tidak di-commit juga dilewati.
        ignorePatterns: [
            '.github/**',
            '**/*.md',
            'docs/**',
            'tmp/**',
            '.playwright-mcp/**',
            'composer.json',
            'resources/js/components/ui/*',
            'resources/views/mail/*',
        ],
        sortTailwindcss: {
            functions: ['clsx', 'cn', 'cva'],
            stylesheet: 'resources/css/app.css',
        },
    },
});
