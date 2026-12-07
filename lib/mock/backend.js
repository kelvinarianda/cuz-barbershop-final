// Backend palsu untuk pengembangan. Bentuk jawaban sama persis dengan kontrak.
import slots from '@/data/mock/slots.json';
import bookingCreate from '@/data/mock/booking-create.json';
import pending from '@/data/mock/booking-pending.json';
import paid from '@/data/mock/booking-paid.json';
import expired from '@/data/mock/booking-expired.json';
import cancelled from '@/data/mock/booking-cancelled.json';
import recommendations from '@/data/mock/recommendations.json';
import { baca, ubah } from './simpanan';

const contoh = { pending, paid, expired, cancelled };
const jeda = (ms = 250) => new Promise((r) => setTimeout(r, ms));

export async function getServices() {
    await jeda();
    return baca().services;
}

export async function getCapsters() {
    await jeda();
    return baca().capsters;
}

// Pola contoh digeser per capster dan tanggal supaya tabel tidak seragam.
function kosongDiContoh(date, capster_id, i) {
    return slots[(i + Number(capster_id) * 2 + Number(date.slice(-2))) % slots.length].available;
}

function daftarSlot(data, date, capster_id) {
    const libur = data.libur.some((l) => l.date === date && l.capster_id === capster_id);
    const milik = (x) => x.date === date && x.capster_id === capster_id;
    const terpakai = new Set([
        ...data.tutup.filter(milik),
        ...data.bookings.filter((b) => milik(b) && ['pending', 'paid'].includes(b.status)),
    ].map((x) => x.time));
    return slots.map(({ time }, i) => ({
        time,
        available: !libur && !terpakai.has(time) && kosongDiContoh(date, capster_id, i),
    }));
}

export async function getSlots({ date, capster_id }) {
    await jeda();
    return daftarSlot(baca(), date, capster_id);
}

// Dipakai admin untuk pelanggan yang datang langsung. Tidak menandai lunas.
export function tambahLangsung(body) {
    return ubah((data) => {
        if (!daftarSlot(data, body.date, body.capster_id).find((s) => s.time === body.time)?.available) return false;
        data.nomor += 1;
        data.bookings.push({ ...body, booking_code: `CUZ-MOCK-${String(data.nomor).padStart(3, '0')}`, status: 'pending', walkin: true });
        return true;
    });
}

const PAKAI_MIDTRANS = Boolean(process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY);
const jawabanLama = (b) => ({ booking_code: b.booking_code, snap_token: b.snap_token, expires_at: b.expires_at ?? bookingCreate.expires_at });

export async function createBooking(body, kunci) {
    const cekAwal = (data) => {
        const lama = kunci && data.bookings.find((b) => b.kunci === kunci);
        if (!lama && !daftarSlot(data, body.date, body.capster_id).find((s) => s.time === body.time)?.available) throw Object.assign(new Error('Jam sudah terisi'), { status: 409 });
        return lama;
    };
    const ada = cekAwal(baca());
    if (ada) return jawabanLama(ada);
    let bayar = null;
    if (PAKAI_MIDTRANS) {
        const res = await fetch('/api/midtrans/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        if (!res.ok) throw Object.assign(new Error('Midtrans gagal'), { midtrans: true });
        bayar = await res.json();
    } else await jeda(500);
    return ubah((data) => {
        const lama = cekAwal(data);
        if (lama) return jawabanLama(lama);
        data.nomor += 1;
        const b = {
            ...body, kunci, status: 'pending',
            booking_code: bayar ? `CUZ-${bayar.order_id.slice(4, 14).toUpperCase()}` : `CUZ-MOCK-${String(data.nomor).padStart(3, '0')}`,
            snap_token: bayar?.snap_token ?? `${bookingCreate.snap_token}-${data.nomor}`,
            ...(bayar && { order_id: bayar.order_id, expires_at: bayar.expires_at, total: bayar.total }),
        };
        data.bookings.push(b);
        return jawabanLama(b);
    });
}

export async function getBooking(booking_code) {
    await jeda();
    const order = baca().bookings.find((x) => x.booking_code === booking_code);
    if (order?.order_id && order.status === 'pending') {
        const res = await fetch(`/api/midtrans/status/${order.order_id}`);
        if (!res.ok) throw new Error('Status belum bisa dicek');
        const { status } = await res.json();
        if (status !== 'pending') ubah((d) => { d.bookings.find((x) => x.booking_code === booking_code).status = status; });
    }
    const data = baca();
    const b = data.bookings.find((x) => x.booking_code === booking_code);
    if (!b) throw Object.assign(new Error('Booking tidak ditemukan'), { status: 404 });
    const service = data.services.find((s) => s.id === b.service_id);
    const capster = data.capsters.find((c) => c.id === b.capster_id);
    return {
        ...contoh[b.status],
        booking_code,
        service: service?.name ?? '',
        capster: capster?.name ?? '',
        date: b.date,
        time: b.time,
        total: b.total ?? service?.price ?? 0,
    };
}

export async function createRecommendation(_isi, signal) {
    await jeda(2400); // cukup lama supaya garis pindai terlihat
    signal?.throwIfAborted();
    return recommendations;
}

// Meniru webhook Midtrans, yang biasanya tiba sedikit setelah popup tertutup.
export function webhookPalsu(snap_token, status) {
    setTimeout(() => ubah((data) => {
        for (const b of data.bookings) if (b.snap_token === snap_token) b.status = status;
    }), 1200);
}
