import { randomBytes } from 'node:crypto';
import services from '@/data/mock/services.json';
import { header, SNAP } from '@/lib/midtransServer';

export async function POST(req) {
    const headers = header();
    if (!headers) return Response.json({ error: 'Midtrans belum diatur.' }, { status: 503 });
    let body;
    try { body = await req.json(); } catch { return Response.json({ error: 'Format salah.' }, { status: 400 }); }
    // Harga diambil dari server, bukan dari browser.
    const service = services.find((s) => s.id === body?.service_id);
    const nama = String(body?.customer_name ?? '').trim().slice(0, 50);
    const hp = String(body?.customer_phone ?? '');
    if (!service || !Number.isInteger(service.price) || service.price < 1 || !nama || !/^628\d{7,11}$/.test(hp)) {
        return Response.json({ error: 'Data tidak lengkap.' }, { status: 400 });
    }
    const order_id = `CUZ-${randomBytes(12).toString('hex')}`;
    const mulai = new Date();
    const akhir = new Date(mulai.getTime() + 15 * 60_000);
    const wib = new Date(mulai.getTime() + 7 * 3_600_000).toISOString().slice(0, 19).replace('T', ' ');
    try {
        const res = await fetch(SNAP, {
            method: 'POST', headers, signal: AbortSignal.timeout(15000),
            body: JSON.stringify({
                transaction_details: { order_id, gross_amount: service.price },
                item_details: [{ id: String(service.id), name: service.name.slice(0, 50), price: service.price, quantity: 1 }],
                customer_details: { first_name: nama, phone: `+${hp}` },
                expiry: { start_time: `${wib} +0700`, unit: 'minutes', duration: 15 },
            }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.token) {
            console.error('[midtrans] token', res.status, data.error_messages);
            return Response.json({ error: 'Midtrans menolak permintaan.' }, { status: 502 });
        }
        return Response.json({ order_id, snap_token: data.token, expires_at: akhir.toISOString(), total: service.price });
    } catch (e) {
        console.error('[midtrans] token', e.message);
        return Response.json({ error: 'Midtrans tidak bisa dihubungi.' }, { status: 502 });
    }
}
