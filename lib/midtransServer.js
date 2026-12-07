// Hanya untuk server. MIDTRANS_SERVER_KEY tidak boleh sampai ke browser.
// Dipakai selama backend tim belum siap, dan hanya mengarah ke sandbox.
export const SNAP = 'https://app.sandbox.midtrans.com/snap/v1/transactions';
export const API = 'https://api.sandbox.midtrans.com/v2';

export function header() {
    const key = process.env.MIDTRANS_SERVER_KEY;
    // Kalau backend tim sudah dipasang, rute ini dimatikan.
    if (!key || process.env.NEXT_PUBLIC_API_URL) return null;
    return { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: `Basic ${Buffer.from(`${key}:`).toString('base64')}` };
}
