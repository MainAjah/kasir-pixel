/**
 * Cek cepat sebelum memuat three.js (Tahap B2): WebGL2 bisa dibuat dan bukan
 * perender perangkat lunak (failIfMajorPerformanceCaveat). Bila gagal, halaman
 * langsung memakai latar cadangan tanpa mengunduh three.
 */
export function supportsHd2dScene(): boolean {
    try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2', {
            failIfMajorPerformanceCaveat: true,
        });
        gl?.getExtension('WEBGL_lose_context')?.loseContext();

        return gl !== null;
    } catch {
        return false;
    }
}
