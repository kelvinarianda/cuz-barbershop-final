'use client';

import { useEffect, useRef, useState } from 'react';
import { getServices } from '@/lib/api';
import { durasi, rupiah } from '@/lib/format';
import { gsap, ScrollTrigger, MOTION_OK } from '@/lib/gsap';
import rincian from '@/data/mock/layanan-fitur.json';
import Bingkai from './Bingkai';
import JudulSection from './JudulSection';
import TombolBooking from './TombolBooking';

// Kartu miring mengikuti kursor (mouse saja).
function Kartu({ gelap, children }) {
    const el = useRef(null);
    const boleh = () => window.matchMedia(`${MOTION_OK} and (hover: hover) and (pointer: fine)`).matches;
    return (
        <li
            data-muncul="naik"
            ref={el}
            onPointerMove={(e) => {
                if (!boleh()) return;
                const r = el.current.getBoundingClientRect();
                gsap.to(el.current, { rotationY: ((e.clientX - r.left) / r.width - 0.5) * 8, rotationX: ((e.clientY - r.top) / r.height - 0.5) * -8, y: -8, transformPerspective: 900, duration: 0.4, overwrite: 'auto' });
            }}
            onPointerLeave={() => gsap.to(el.current, { rotationX: 0, rotationY: 0, y: 0, duration: 0.6, overwrite: 'auto' })}
            className={`flex w-[84%] shrink-0 snap-center flex-col rounded-[1.5rem] border p-6 sm:w-[55%] lg:w-auto lg:shrink lg:p-7 ${gelap ? 'border-ink bg-ink text-cream' : 'border-ink/20 bg-white hover:border-ink'}`}
        >
            {children}
        </li>
    );
}

export default function Pricelist({ foto, alat, utama }) {
    const [services, setServices] = useState(null);
    const [gagal, setGagal] = useState(false);
    const [ulang, setUlang] = useState(0);
    const [pos, setPos] = useState(0);
    const rel = useRef(null);

    useEffect(() => {
        let batal = false;
        setGagal(false);
        getServices()
            .then((data) => !batal && setServices(data))
            .catch(() => !batal && setGagal(true));
        return () => { batal = true; };
    }, [ulang]);

    useEffect(() => { ScrollTrigger.refresh(); }, [services]);

    return (
        <section id="harga" aria-labelledby="judul-harga" className="bg-cream text-ink">
            <div className="mx-auto max-w-[1200px] px-5 py-16 lg:py-24">
                <div className="flex flex-wrap items-center justify-between gap-8">
                    <div className="max-w-2xl"><JudulSection utama={utama} terang id="judul-harga" label={utama ? 'Layanan' : '04 · Layanan'}>Harga jelas sebelum duduk.</JudulSection></div>
                    <div className="hidden gap-4 md:flex" aria-hidden="true"><Bingkai foto={foto} bentuk="oval" ambang={-8} className="h-32 w-32" /><Bingkai foto={alat} bentuk="oval" ambang={10} className="mt-8 h-24 w-24" /></div>
                </div>
                <div className="mt-12 min-h-[22rem]">
                    {gagal ? (
                        <div role="alert"><p>Daftar harga gagal dimuat. Cek koneksimu.</p><button type="button" onClick={() => setUlang((n) => n + 1)} className="btn-gelap mt-4">Coba lagi</button></div>
                    ) : !services ? <p role="status">Memuat harga…</p> : services.length === 0 ? <p>Daftar harga belum tersedia.</p> : (
                        <>
                            <ul
                                ref={rel}
                                onScroll={(e) => { const el = e.currentTarget; const k = el.children[0]; if (k) setPos(Math.min(services.length - 1, Math.round(el.scrollLeft / (k.offsetWidth + 16)))); }}
                                className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:grid lg:snap-none lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0"
                            >
                                {services.map((s, i) => {
                                    const isi = rincian.isi[s.id];
                                    return (
                                        <Kartu key={s.id} gelap={i === 1}>
                                            <div className="flex items-center justify-between gap-3"><p className="text-sm">{rincian.cocok[s.id] ?? 'Layanan'}</p><p className={`rounded-full px-3 py-1 text-xs font-bold ${i === 1 ? 'bg-brass text-ink' : 'bg-kertas'}`}>{durasi(s.duration_minutes)}</p></div>
                                            <h3 className="mt-4 break-words text-2xl font-bold">{s.name}</h3>
                                            <p className="mt-3 text-4xl font-bold">{rupiah(s.price)}</p>
                                            <p className="mt-4 leading-relaxed">{s.description}</p>
                                            {isi && (
                                                <ul className={`mt-6 grid gap-3 border-t pt-6 ${i === 1 ? 'border-line-2' : 'border-garis'}`}>
                                                    {rincian.fitur.map((f, n) => { const ada = isi.includes(n); return (
                                                        <li key={f} className={`flex items-center gap-3 text-sm ${ada ? 'font-bold' : i === 1 ? 'text-mute' : 'text-redup'}`}>
                                                            <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${ada ? 'bg-brass text-ink' : i === 1 ? 'bg-line-2' : 'bg-kertas'}`}><svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d={ada ? 'M4 12l6 6L20 6' : 'M6 6l12 12M18 6L6 18'} /></svg></span>
                                                            {f}<span className="sr-only">{ada ? ', termasuk' : ', tidak termasuk'}</span>
                                                        </li>
                                                    ); })}
                                                </ul>
                                            )}
                                            <div className="mt-auto pt-7"><TombolBooking detail={{ service_id: s.id }} className={`${i === 1 ? 'btn !min-h-12' : 'btn-gelap'} w-full`}>Booking<span className="sr-only"> {s.name}</span></TombolBooking></div>
                                        </Kartu>
                                    );
                                })}
                            </ul>
                            <div role="group" aria-label="Pilih kartu harga" className="mt-1 flex justify-center gap-1 lg:hidden">
                                {services.map((s, i) => (
                                    <button key={s.id} type="button" aria-label={`Lihat ${s.name}`} aria-current={pos === i} onClick={() => rel.current?.children[i]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })} className="inline-flex h-11 w-6 items-center justify-center">
                                        <span className={`block h-2 rounded-full motion-safe:transition-all motion-safe:duration-300 ${pos === i ? 'w-6 bg-ink' : 'w-2 bg-ink/25'}`} />
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}
