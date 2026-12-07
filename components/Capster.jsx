'use client';

import { useEffect, useRef, useState } from 'react';
import profil from '@/data/mock/capster-profil.json';
import { getCapsters, getServices, getSlots } from '@/lib/api';
import { sekarangWIB } from '@/lib/format';
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from '@/lib/gsap';
import Foto from './Foto';
import JudulSection from './JudulSection';
import TombolBooking from './TombolBooking';

// Instagram belum ada di kontrak /api/capsters, jadi dibaca dari data lokal berdasarkan id.
function Instagram({ id, nama }) {
    const akun = profil.find((p) => p.id === id)?.instagram;
    if (!akun) return null;
    return (
        <a href={`https://www.instagram.com/${encodeURIComponent(akun)}/`} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4 hover:text-brass">
            @{akun}<span className="sr-only">, Instagram {nama}, buka tab baru</span>
        </a>
    );
}

// Kartu berputar: depan profil, belakang jam kosong hari ini.
function KartuCapster({ c }) {
    const el = useRef(null);
    const [balik, setBalik] = useState(false);
    const [jam, setJam] = useState(null);
    const pertama = useRef(true);
    useGSAP(() => {
        const lama = pertama.current || !window.matchMedia(MOTION_OK).matches;
        pertama.current = false;
        gsap.to(el.current, { rotationY: balik ? 180 : 0, duration: lama ? 0 : 0.8, ease: 'expo.out' });
    }, { dependencies: [balik] });
    async function putar() {
        setBalik(!balik);
        if (balik) return;
        setJam(null);
        try {
            const kini = sekarangWIB();
            const [s] = await getServices();
            const isi = await getSlots({ date: kini.date, capster_id: c.id, service_id: s.id });
            setJam(isi.filter((x) => x.available && x.time > kini.time).map((x) => x.time));
        } catch { setJam('gagal'); }
    }
    return (
        <li data-muncul="naik" className="[perspective:1200px]">
            <div ref={el} className="relative h-[29rem] [transform-style:preserve-3d]">
                <div inert={balik} className="group absolute inset-0 flex flex-col overflow-hidden rounded-[1.5rem] border border-line-2 bg-ink-2 [backface-visibility:hidden] hover:border-brass">
                    <div className="relative h-60 shrink-0 overflow-hidden">
                        {c.photo_url ? <Foto src={c.photo_url} alt={c.name} className="object-[50%_22%] motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" /> : <div className="flex h-full items-end justify-between bg-brass px-6 text-ink"><span className="judul text-[13rem] leading-[0.75] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:-translate-y-3" aria-hidden="true">{c.name.slice(0, 1)}</span><span className="pb-5 text-xs font-bold">Foto menyusul</span></div>}
                    </div>
                    <div className="flex grow flex-col p-6">
                        <h3 className="judul break-words text-4xl">{c.name}</h3>
                        <p className="mt-2 text-mute">{c.specialty}</p>
                        <Instagram id={c.id} nama={c.name} />
                        <div className="mt-auto flex flex-wrap gap-2"><TombolBooking detail={{ capster_id: c.id }} className="btn">Pilih<span className="sr-only"> {c.name}</span></TombolBooking><button type="button" onClick={putar} className="btn-garis">Jam hari ini<span className="sr-only"> {c.name}</span></button></div>
                    </div>
                </div>
                <div inert={!balik} className="absolute inset-0 flex flex-col rounded-[1.5rem] bg-cream p-6 text-ink [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    <h3 className="judul text-4xl">{c.name}</h3><p className="mt-1 text-sm">Jam kosong hari ini</p>
                    <div className="mt-5 grow overflow-auto" aria-live="polite">{jam === null ? <p>Memuat…</p> : jam === 'gagal' ? <p>Jadwal gagal dimuat.</p> : jam.length === 0 ? <p>Sudah penuh hari ini. Coba hari lain.</p> : <div className="grid grid-cols-3 gap-2">{jam.map((t) => <TombolBooking key={t} detail={{ capster_id: c.id, date: sekarangWIB().date, time: t }} className="min-h-11 rounded-full border border-ink text-sm font-bold hover:bg-ink hover:text-cream">{t}</TombolBooking>)}</div>}</div>
                    <button type="button" onClick={putar} className="btn-gelap mt-4">Kembali</button>
                </div>
            </div>
        </li>
    );
}

export default function Capster({ utama }) {
    const [daftar, setDaftar] = useState(null);
    const [gagal, setGagal] = useState(false);
    const [ulang, setUlang] = useState(0);
    useEffect(() => {
        let batal = false;
        setGagal(false);
        getCapsters().then((d) => !batal && setDaftar(d)).catch(() => !batal && setGagal(true));
        return () => { batal = true; };
    }, [ulang]);
    useEffect(() => { ScrollTrigger.refresh(); }, [daftar]);
    return (
        <section id="capster" aria-labelledby="judul-capster" className="">
            <div className="mx-auto max-w-[1200px] px-5 py-12 lg:py-20">
                <JudulSection utama={utama} id="judul-capster" label="Capster">Pilih tangan yang kamu percaya.</JudulSection>
                <div className="mt-12 min-h-[24rem]">
                    {gagal ? <div role="alert"><p>Daftar capster gagal dimuat.</p><button type="button" className="btn-garis mt-4" onClick={() => setUlang((n) => n + 1)}>Coba lagi</button></div>
                        : !daftar ? <p role="status" className="text-mute">Memuat capster…</p>
                            : daftar.length === 0 ? <p>Daftar capster belum tersedia.</p>
                                : (
                                    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                        {daftar.map((c) => <KartuCapster key={c.id} c={c} />)}
                                    </ul>
                                )}
                </div>
            </div>
        </section>
    );
}
