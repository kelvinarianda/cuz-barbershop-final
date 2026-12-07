'use client';

import { useEffect, useRef, useState } from 'react';
import galeri from '@/data/mock/galeri.json';
import { MOTION_OK } from '@/lib/gsap';
import Foto from './Foto';
import JudulSection from './JudulSection';

export default function Galeri({ utama }) {
    const rel = useRef(null);
    const seret = useRef(null);
    const diam = useRef(false); // kursor atau fokus sedang di galeri
    const [jalan, setJalan] = useState(false);
    const [aktif, setAktif] = useState(0);
    const langkahKe = (i) => {
        const el = rel.current;
        el.scrollTo({ left: i * (el.querySelector('li').offsetWidth + 24), behavior: window.matchMedia(MOTION_OK).matches ? 'smooth' : 'instant' });
    };
    const geser = (arah) => {
        const el = rel.current;
        const langkah = el.querySelector('li').offsetWidth + 24;
        const habis = arah > 0 ? el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 : el.scrollLeft <= 8;
        el.scrollTo({ left: habis ? (arah > 0 ? 0 : el.scrollWidth) : el.scrollLeft + arah * langkah, behavior: window.matchMedia(MOTION_OK).matches ? 'smooth' : 'instant' });
    };
    useEffect(() => setJalan(window.matchMedia(MOTION_OK).matches), []);
    useEffect(() => {
        if (!jalan) return;
        let terlihat = false;
        const io = new IntersectionObserver(([e]) => { terlihat = e.isIntersecting; }, { threshold: 0.3 });
        io.observe(rel.current);
        const t = setInterval(() => { if (terlihat && !diam.current && !seret.current) geser(1); }, 3500);
        return () => { clearInterval(t); io.disconnect(); };
    }, [jalan]);
    const lepas = () => { seret.current = null; if (rel.current) rel.current.style.scrollSnapType = ''; };
    const panah = (arah, nama, d, sisi) => <button type="button" aria-label={nama} onClick={() => geser(arah)} className={`absolute top-1/2 z-10 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-brass bg-ink text-cream hover:bg-brass hover:text-ink lg:inline-flex ${sisi}`}><svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d={d} /></svg></button>;
    return (
        <section id="galeri" aria-labelledby="judul-galeri" className="overflow-hidden">
            <div className="mx-auto max-w-[1200px] px-5 py-12 lg:py-20">
                <div className="flex flex-wrap items-end justify-between gap-4"><div><JudulSection utama={utama} id="judul-galeri" label="Galeri">Hasil dari kursi kami.</JudulSection></div><button type="button" onClick={() => setJalan(!jalan)} className="min-h-11 text-sm font-bold underline underline-offset-4">{jalan ? 'Jeda' : 'Putar otomatis'}</button></div>
                <div className="relative mt-10" onPointerEnter={() => { diam.current = true; }} onPointerLeave={() => { diam.current = false; }} onFocus={() => { diam.current = true; }} onBlur={() => { diam.current = false; }}>
                    {panah(-1, 'Foto sebelumnya', 'M15 5l-7 7 7 7', '-left-7')}
                    {panah(1, 'Foto berikutnya', 'M9 5l7 7-7 7', '-right-7')}
                    <ul
                        ref={rel}
                        tabIndex={0}
                        aria-label="Galeri, geser ke samping"
                        className="rel-galeri flex cursor-grab snap-x snap-mandatory gap-6 overflow-x-auto py-4 active:cursor-grabbing"
                        onPointerDown={(e) => {
                            if (e.pointerType !== 'mouse' || e.button) return;
                            seret.current = { x: e.clientX, awal: rel.current.scrollLeft };
                            rel.current.style.scrollSnapType = 'none';
                            rel.current.setPointerCapture(e.pointerId);
                        }}
                        onPointerMove={(e) => { if (seret.current) rel.current.scrollLeft = seret.current.awal - (e.clientX - seret.current.x); }}
                        onScroll={(e) => { const el = e.currentTarget; const li = el.querySelector('li'); if (li) setAktif(Math.min(galeri.length - 1, Math.round(el.scrollLeft / (li.offsetWidth + 24)))); }}
                        onPointerUp={lepas}
                        onPointerCancel={lepas}
                    >
                        {galeri.map((g, i) => (
                            <li key={g.id} className="group w-[72vw] shrink-0 select-none snap-start sm:w-72 lg:w-[22rem]">
                                <figure className="rounded-[1.5rem] bg-cream p-3 text-ink motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:-translate-y-2 motion-safe:group-hover:-rotate-1">
                                    <div className="aspect-square overflow-hidden rounded-[1rem]"><Foto src={g.photo_url} alt={`Potongan ${g.name}`} isi="Foto menyusul" className="pointer-events-none motion-safe:transition-transform motion-safe:duration-[900ms] motion-safe:group-hover:scale-105" /></div>
                                    <figcaption className="flex items-end justify-between gap-3 px-2 pb-2 pt-4"><span className="judul text-3xl">{g.name}</span><span className="text-sm">No. {String(i + 1).padStart(2, '0')} · {g.capster}</span></figcaption>
                                </figure>
                            </li>
                        ))}
                    </ul>
                    <div className="mt-4 flex justify-center gap-2">
                        {galeri.map((g, i) => (
                            <button key={g.id} type="button" aria-label={`Ke foto ${i + 1}: ${g.name}`} aria-current={aktif === i ? 'true' : undefined} onClick={() => langkahKe(i)} className="inline-flex h-11 w-6 items-center justify-center">
                                <span className={`block h-2 rounded-full motion-safe:transition-all motion-safe:duration-300 ${aktif === i ? 'w-6 bg-brass' : 'w-2 bg-line-2'}`} />
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
