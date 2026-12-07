import { MIDTRANS_ASLI, PAKAI_MOCK } from './api';

const SNAP_URL = 'https://app.sandbox.midtrans.com/snap/snap.js';
let memuat;

function muatSnap() {
    if (window.snap) return Promise.resolve(window.snap);
    memuat ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        const gagal = () => {
            script.remove();
            memuat = undefined; // supaya bisa dicoba lagi
            reject(new Error('Snap gagal dimuat'));
        };
        const kunci = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
        if (!kunci) return gagal();
        script.src = SNAP_URL;
        script.dataset.clientKey = kunci;
        script.onload = () => (window.snap ? resolve(window.snap) : gagal());
        script.onerror = gagal;
        document.head.append(script);
    });
    return memuat;
}

// Selesai saat popup ditutup. Hasilnya hanya petunjuk: status asli tetap dari GET /api/bookings/{code}.
export async function bukaSnap(snapToken) {
    const snap = PAKAI_MOCK && !MIDTRANS_ASLI ? await import('./mock/snap') : await muatSnap();
    return new Promise((resolve) => {
        snap.pay(snapToken, {
            onSuccess: () => resolve('sukses'),
            onPending: () => resolve('tertunda'),
            onError: () => resolve('gagal'),
            onClose: () => resolve('ditutup'),
            
        });
    });
}
