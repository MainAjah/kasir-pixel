/*
 * Tipe tata letak lama (AppLayoutProps, AppVariant, AuthLayoutProps) dihapus di
 * Tahap B7: tata letaknya sudah dihapus di Tahap B6b dan tipe ini tidak lagi
 * dipakai. Kerangka HD-2D punya tipe sendiri di layouts/hd2d.
 */
export type FlashToast = {
    type: 'success' | 'info' | 'warning' | 'error';
    message: string;
};
