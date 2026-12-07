'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import TombolBooking from '../TombolBooking';

export default function CariBooking() {
    const router = useRouter();
    const [kode, setKode] = useState('');
    const [error, setError] = useState('');
    function cari(e) {
        e.preventDefault();
        if (!kode.trim()) return setError('Isi kode bookingmu dulu.');
        router.push(`/booking/${encodeURIComponent(kode.trim())}`);
    }
    return (
        <section aria-labelledby="judul-cari" className="mx-auto flex max-w-xl flex-col items-center px-5 py-20 text-center lg:min-h-[calc(100svh-14rem)] lg:justify-center">
            <h1 id="judul-cari" className="judul text-[clamp(2.25rem,7vw,3.5rem)]">Cek bookingmu</h1>
            <p className="mt-4 text-mute">Masukkan kode booking untuk melihat status dan membayar. Tidak perlu login.</p>
            <form onSubmit={cari} noValidate className="mt-8 w-full text-left">
                <label htmlFor="kode" className="font-bold">Kode booking</label>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row"><input id="kode" name="kode" autoComplete="off" placeholder="Contoh: CUZ-XXXXXXXXXX" value={kode} onChange={(e) => { setKode(e.target.value); setError(''); }} aria-invalid={!!error} aria-describedby="salah-kode" className="block min-h-12 w-full rounded-full border border-dim bg-ink-2 px-5 text-cream placeholder:text-mute" /><button type="submit" className="btn !min-h-12 shrink-0 px-8">Cek booking</button></div>
                <p id="salah-kode" role="alert" className="mt-3 font-bold text-brass empty:hidden">{error}</p>
            </form>
            <p className="mt-8 text-mute">Belum punya booking?</p><TombolBooking className="min-h-11 font-bold underline underline-offset-4">Booking sekarang</TombolBooking>
        </section>
    );
}
