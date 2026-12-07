/** @type {import('next').NextConfig} */
export default {
    allowedDevOrigins: ['192.168.56.1'],
    devIndicators: false, // sembunyikan tombol N saat npm run dev; error tetap tampil
    // Folder induk bisa punya lockfile lain, jadi root ditetapkan di sini.
    turbopack: { root: import.meta.dirname },
    poweredByHeader: false, // jangan umumkan "X-Powered-By: Next.js"
    // Header keamanan dasar untuk semua halaman.
    async headers() {
        return [{
            source: '/:path*',
            headers: [
                { key: 'X-Content-Type-Options', value: 'nosniff' },
                { key: 'X-Frame-Options', value: 'SAMEORIGIN' }, // situs tidak bisa dibungkus iframe situs lain (clickjacking)
                { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' }, // kamera hanya untuk Cek Gaya
                { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
            ],
        }];
    },
};
