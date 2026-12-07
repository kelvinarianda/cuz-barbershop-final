'use client';

import Link from 'next/link';
import { useState } from 'react';
import { infoToko, linkWA } from '@/lib/infoToko';

const TANYA = [
    ['Perlu bikin akun untuk booking?', 'Tidak. Cukup isi nama dan nomor WhatsApp, pilih capster dan jam, lalu bayar. Kode booking langsung muncul di layar.'],
    ['Bayarnya pakai apa?', 'Pembayaran lewat Midtrans, jadi bisa QRIS, e-wallet, atau transfer bank. Kursimu dikunci begitu pembayaran masuk.'],
    ['Kalau mau ganti jam atau batal?', `Kabari kami lewat WhatsApp ${infoToko.waBooking} dengan menyebut kode bookingmu, nanti kami bantu atur.`],
    ['Bisa datang tanpa booking?', 'Bisa, selama ada kursi kosong. Tapi pelanggan yang sudah booking didahulukan, jadi booking lebih aman di jam ramai.'],
    ['Bingung mau potong model apa?', 'Coba Cek Gaya. Unggah foto atau pakai kamera, nanti kami tunjukkan bentuk wajahmu dan potongan yang cocok.'],
];

export default function Tanya() {
    const [buka, setBuka] = useState(0);
    return (
        <section id="tanya" aria-labelledby="judul-tanya" className="border-t border-line px-5 py-24 md:py-32">
            <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-20">
                <div>
                    <p className="text-xs font-bold uppercase tracking-label text-brass">Sering ditanya</p>
                    <h2 id="judul-tanya" className="judul mt-4 text-[clamp(3rem,7vw,5.5rem)]">Sebelum<br />kamu datang</h2>
                    <p className="mt-6 max-w-sm text-mute">Belum ketemu jawabannya? Tanya langsung, kami balas di jam buka.</p>
                    <div className="mt-8 flex flex-wrap gap-3"><a href={linkWA('Halo Cuz, aku mau tanya.')} target="_blank" rel="noopener noreferrer" className="btn">Chat WhatsApp<span className="sr-only">, buka tab baru</span></a><Link href="/cek-gaya" className="btn-garis">Coba Cek Gaya</Link></div>
                </div>
                <ul className="border-t border-line">
                    {TANYA.map(([t, j], i) => {
                        const aktif = buka === i;
                        return (
                            <li key={t} className="border-b border-line">
                                <h3>
                                    <button type="button" id={`tanya-${i}`} aria-expanded={aktif} aria-controls={`jawab-${i}`} onClick={() => setBuka(aktif ? -1 : i)} className="group flex min-h-16 w-full items-center gap-6 py-6 text-left">
                                        <span className={`grow text-lg font-bold motion-safe:transition-colors ${aktif ? 'text-cream' : 'text-mute group-hover:text-cream'}`}>{t}</span>
                                        <span aria-hidden="true" className={`relative h-5 w-5 shrink-0 motion-safe:transition-colors ${aktif ? 'text-brass' : 'text-mute group-hover:text-cream'}`}><span className="absolute left-0 top-1/2 h-0.5 w-5 -translate-y-1/2 bg-current" /><span className={`absolute left-1/2 top-0 h-5 w-0.5 -translate-x-1/2 bg-current motion-safe:transition-transform motion-safe:duration-300 ${aktif ? 'scale-y-0' : 'scale-y-100'}`} /></span>
                                    </button>
                                </h3>
                                <div id={`jawab-${i}`} role="region" aria-labelledby={`tanya-${i}`} className={`grid motion-safe:transition-[grid-template-rows] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)] ${aktif ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                                    <div className="overflow-hidden"><p className="max-w-xl pb-6 pr-10 leading-relaxed text-mute">{j}</p></div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
