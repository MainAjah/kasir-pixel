<?php

/*
 * Pesan autentikasi (Tahap B3b). Dipakai Fortify saat login gagal
 * (auth.failed), saat batas percobaan tercapai (auth.throttle), dan aturan
 * current_password bawaan Laravel (auth.password).
 */

return [

    'failed' => 'Email atau kata sandi tidak cocok dengan data kami.',
    'password' => 'Kata sandi yang dimasukkan salah.',
    'throttle' => 'Terlalu banyak percobaan masuk. Coba lagi dalam :seconds detik.',

];
