// Satu-satunya pintu ke backend. Nama field mengikuti kontrak data di SKILL.md.
// Tanpa NEXT_PUBLIC_API_URL, semua panggilan dijawab backend palsu di lib/mock/.
const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');

export const PAKAI_MOCK = !API_URL;
// Tanpa backend pun pembayaran bisa memakai Midtrans sandbox asli lewat app/api/midtrans.
export const MIDTRANS_ASLI = Boolean(process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY);

async function panggil(path, opsi = {}) {
    const res = await fetch(API_URL + path, {
        cache: 'no-store',
        ...opsi,
        headers: { Accept: 'application/json', ...opsi.headers },
    });
    if (!res.ok) throw Object.assign(new Error(`${path} menjawab ${res.status}`), { status: res.status });
    return res.json();
}

const mock = () => import('./mock/backend');

export async function getServices() {
    return PAKAI_MOCK ? (await mock()).getServices() : panggil('/api/services');
}

export async function getCapsters() {
    return PAKAI_MOCK ? (await mock()).getCapsters() : panggil('/api/capsters');
}

export async function getSlots({ date, capster_id, service_id }) {
    if (PAKAI_MOCK) return (await mock()).getSlots({ date, capster_id, service_id });
    return panggil(`/api/slots?${new URLSearchParams({ date, capster_id, service_id })}`);
}

// kunci: sama untuk percobaan ulang booking yang sama, supaya backend tidak membuat dua booking.
export async function createBooking(body, kunci) {
    if (PAKAI_MOCK) return (await mock()).createBooking(body, kunci);
    return panggil('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': kunci },
        body: JSON.stringify(body),
    });
}

// isi: { photo: File } atau { sample_id }
export async function createRecommendation(isi, signal) {
    if (PAKAI_MOCK) return (await mock()).createRecommendation(isi, signal);
    const body = new FormData();
    for (const [k, v] of Object.entries(isi)) body.append(k, v);
    return panggil('/api/recommendations', { method: 'POST', body, signal });
}

// Simulasi potongan rambut AI di foto pelanggan: { photo: Blob/File, hairstyle_id, style_name }
export async function createHairPreview(isi, signal) {
    if (PAKAI_MOCK) throw new Error('Simulasi foto AI membutuhkan server AI aktif.');
    const body = new FormData();
    for (const [k, v] of Object.entries(isi)) if (v !== undefined && v !== null) body.append(k, v);
    return panggil('/api/hair-preview', { method: 'POST', body, signal });
}

export async function getBooking(bookingCode) {
    if (PAKAI_MOCK) return (await mock()).getBooking(bookingCode);
    return panggil(`/api/bookings/${encodeURIComponent(bookingCode)}`);
}
