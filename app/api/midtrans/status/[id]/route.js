import { API, header } from '@/lib/midtransServer';

// Status diambil langsung dari Midtrans. Browser tidak pernah menentukan lunas sendiri.
export async function GET(_req, { params }) {
    const headers = header();
    if (!headers) return Response.json({ error: 'Midtrans belum diatur.' }, { status: 503 });
    const { id } = await params;
    if (!/^CUZ-[0-9a-f]{24}$/.test(id)) return Response.json({ error: 'Kode salah.' }, { status: 400 });
    try {
        const res = await fetch(`${API}/${id}/status`, { headers, cache: 'no-store', signal: AbortSignal.timeout(15000) });
        const d = await res.json();
        const kode = String(d.status_code);
        // 404: pelanggan belum memilih cara bayar.
        if (kode === '404') return Response.json({ status: 'pending' });
        if (d.order_id !== id) throw new Error(`jawaban ${kode}`);
        const aman = !d.fraud_status || d.fraud_status === 'accept';
        const status = ['settlement', 'capture'].includes(d.transaction_status) && kode === '200' && aman ? 'paid'
            : d.transaction_status === 'expire' ? 'expired'
                : ['cancel', 'deny', 'failure', 'refund'].includes(d.transaction_status) ? 'cancelled' : 'pending';
        return Response.json({ status });
    } catch (e) {
        console.error('[midtrans] status', e.message);
        return Response.json({ error: 'Status tidak bisa dicek.' }, { status: 502 });
    }
}
