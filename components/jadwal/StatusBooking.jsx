'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getBooking, MIDTRANS_ASLI, PAKAI_MOCK } from '@/lib/api';
import { bacaBayar, simpanBayar } from '@/lib/booking';
import { batasBayar, rupiah, tanggalLengkap } from '@/lib/format';
import { bukaSnap } from '@/lib/snap';
import { linkWA } from '@/lib/infoToko';
import TombolBooking from '../TombolBooking';

const teks = {
    pending: ['Menunggu pembayaran', 'Selesaikan pembayaran, atau cek status kalau kamu sudah bayar.'],
    paid: ['Booking lunas', 'Simpan kode ini dan tunjukkan waktu kamu datang.'],
    expired: ['Waktu bayar habis', 'Booking ini sudah tidak berlaku. Silakan pilih jam lagi.'],
    cancelled: ['Booking dibatalkan', 'Booking ini sudah tidak berlaku. Silakan pilih jam lagi.'],
};

export default function StatusBooking({ code }) {
    const [booking, setBooking] = useState(null);
    const [bayarInfo, setBayarInfo] = useState(null);
    const [hilang, setHilang] = useState(false);
    const [error, setError] = useState('');
    const [sibuk, setSibuk] = useState(true);
    const [tersalin, setTersalin] = useState(false);
    const hidup = useRef(true);
    const kunci = useRef(false);
    const judul = useRef(null);

    // Status lunas hanya dari backend. Webhook bisa telat, jadi dicek beberapa kali.
    const cek = useCallback(async (percobaan = 1) => {
        for (let i = 0; i < percobaan; i++) {
            if (i) await new Promise((r) => setTimeout(r, 1500));
            if (!hidup.current) return;
            try {
                const b = await getBooking(code);
                if (!hidup.current) return;
                setBooking(b);
                setError('');
                if (b.status !== 'pending') return b;
                if (i === percobaan - 1) return b;
            } catch (e) {
                if (!hidup.current) return;
                if (e.status === 404) setHilang(true);
                else setError('Status belum bisa dicek. Coba lagi sebentar lagi.');
                return;
            }
        }
    }, [code]);

    const bayar = useCallback(async (token) => {
        let hasil;
        try {
            hasil = await bukaSnap(token);
        } catch {
            if (hidup.current) setError('Halaman pembayaran gagal dibuka. Cek koneksi, lalu coba lagi.');
            return;
        }
        await cek(hasil === 'sukses' ? 6 : hasil === 'gagal' ? 3 : 1);
    }, [cek]);

    const sekali = useCallback(async (proses) => {
        if (kunci.current) return;
        kunci.current = true;
        setSibuk(true);
        try { await proses(); } finally {
            kunci.current = false;
            if (hidup.current) setSibuk(false);
        }
    }, []);

    useEffect(() => {
        hidup.current = true;
        const info = bacaBayar(code);
        setBayarInfo(info);
        sekali(async () => {
            const b = await cek();
            // Popup dibuka otomatis hanya sekali, tepat setelah booking dibuat.
            if (b?.status === 'pending' && info?.bukaOtomatis && hidup.current) {
                simpanBayar(code, { ...info, bukaOtomatis: false });
                await bayar(info.snap_token);
            }
        });
        return () => { hidup.current = false; };
    }, [code, cek, bayar, sekali]);

    useEffect(() => { if (booking?.status) judul.current?.focus({ preventScroll: true }); }, [booking?.status]);

    async function salin() {
        try {
            await navigator.clipboard.writeText(code);
            setTersalin(true);
        } catch {
            setError('Kode gagal disalin. Catat kodenya, ya.');
        }
    }

    const [nama, isi] = hilang ? ['Booking tidak ketemu', 'Cek lagi kodenya, lalu coba sekali lagi.'] : booking ? (teks[booking.status] ?? ['Status belum diketahui', 'Coba cek status sebentar lagi.']) : ['Mengecek booking', ''];
    const pesan = booking && `Booking Cuz\nKode: ${booking.booking_code}\n${booking.service}\n${booking.capster}\n${tanggalLengkap(booking.date)}, ${booking.time}`;

    return (
        <section aria-labelledby="judul-status" className="mx-auto max-w-[1440px] px-5 py-12 lg:py-20 xl:px-10">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_28rem] lg:items-start">
                <div aria-live="polite">
                    <p className="label text-brass">Status booking</p>
                    <h1 ref={judul} tabIndex={-1} id="judul-status" className="judul mt-5 text-[clamp(2.25rem,7vw,4rem)] focus:outline-none">{nama}</h1>
                    <p className="mt-6 max-w-md leading-relaxed text-mute lg:text-lg">{isi}</p>
                    <p role="alert" className="mt-4 font-bold text-brass empty:hidden">{error}</p>
                    {booking?.status === 'pending' && bayarInfo && (
                        <div className="mt-8 max-w-2xl border-y border-line-2">
                            <p className="label pt-5 text-mute">Bisa dibayar dengan</p>
                            <ul className="grid gap-x-8 py-3 sm:grid-cols-3">
                                {[['QRIS', 'Scan dari m-banking atau e-wallet'], ['E-wallet', 'Bayar dari aplikasi di HP'], ['Transfer bank', 'Nomor virtual account']].map(([k, v]) => <li key={k} className="py-3"><p className="judul text-3xl">{k}</p><p className="mt-2 text-sm text-mute">{v}</p></li>)}
                            </ul>
                            <p className="pb-5 text-sm text-mute">Pilih caranya di jendela Midtrans. Pilihan yang muncul mengikuti akun Midtrans Cuz.</p>
                        </div>
                    )}
                    <div className="mt-8 flex flex-wrap gap-3">
                        {booking?.status === 'pending' && bayarInfo && <button type="button" disabled={sibuk} onClick={() => sekali(() => bayar(bayarInfo.snap_token))} className="btn tombol-bayar !min-h-12 px-7 disabled:opacity-75">{sibuk ? 'Mengecek…' : 'Bayar sekarang'}</button>}
                        {!hilang && booking?.status !== 'paid' && !['expired', 'cancelled'].includes(booking?.status) && <button type="button" disabled={sibuk} onClick={() => sekali(() => cek())} className="btn-garis !min-h-12 px-7">Cek status</button>}
                        {['expired', 'cancelled'].includes(booking?.status) && <TombolBooking>Pilih jam lagi</TombolBooking>}
                        {hilang && <Link href="/booking" className="btn">Masukkan kode lain</Link>}
                        {booking?.status === 'paid' && (
                            <>
                                <a href={`https://wa.me/?text=${encodeURIComponent(pesan)}`} target="_blank" rel="noopener noreferrer" className="btn !min-h-12 px-7">Simpan ke WhatsApp<span className="sr-only">, buka tab baru</span></a>
                                {linkWA('') && <a href={linkWA(`Halo Cuz, ini bookingku.\n${pesan}`)} target="_blank" rel="noopener noreferrer" className="btn-garis !min-h-12 px-7">Kabari Cuz di WA<span className="sr-only">, buka tab baru</span></a>}
                                <button type="button" onClick={() => window.print()} className="btn-garis !min-h-12 px-7">Cetak atau simpan PDF</button>
                            </>
                        )}
                    </div>
                </div>
                {booking && !hilang && (
                    <div className="rounded bg-cream p-6 text-ink sm:p-8">
                        <p className="label">Kode booking</p>
                        <p className="judul mt-3 break-words text-4xl leading-display">{booking.booking_code}</p>
                        <button type="button" onClick={salin} className="mt-1 min-h-11 text-sm font-bold underline underline-offset-4">{tersalin ? 'Kode tersalin' : 'Salin kode'}</button>
                        <dl className="mt-4 divide-y divide-ink/20 border-y border-ink/20">
                            {[['Layanan', booking.service], ['Capster', booking.capster], ['Waktu', `${tanggalLengkap(booking.date)}, ${booking.time}`], ...(bayarInfo?.gaya ? [['Gaya', bayarInfo.gaya.name]] : []), ['Total', rupiah(booking.total)]].map(([k, v]) => (
                                <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-3 py-3"><dt className="text-sm">{k}</dt><dd className="font-bold">{v}</dd></div>
                            ))}
                        </dl>
                        {booking.status === 'pending' && bayarInfo && <p className="mt-4 text-sm">Bayar sebelum <strong>{batasBayar(bayarInfo.expires_at) ?? '[BATAS BAYAR]'}</strong>.</p>}
                        {PAKAI_MOCK && <p className="mt-4 text-xs">{MIDTRANS_ASLI ? 'Midtrans sandbox: pembayaran uji.' : 'Mode simulasi: tidak ada pembayaran sungguhan.'}</p>}
                    </div>
                )}
            </div>
        </section>
    );
}
