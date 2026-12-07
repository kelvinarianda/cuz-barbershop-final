'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Flip } from 'gsap/Flip';
import galeri from '@/data/mock/galeri.json';
import { gsap, MOTION_OK } from '@/lib/gsap';
import Foto from './Foto';
import JudulSection from './JudulSection';

gsap.registerPlugin(Flip);

// Tumpukan kartu: kartu depan pindah ke belakang, sisanya maju.
export default function TumpukanGaleri() {
    const [urutan, setUrutan] = useState(galeri.map((g) => g.id));
    const akar = useRef(null);
    const state = useRef(null);
    const kartu = () => akar.current.querySelectorAll('.kartu-tumpuk');

    function geser(arah) {
        Flip.killFlipsOf(kartu(), true);
        if (window.matchMedia(MOTION_OK).matches) state.current = Flip.getState(kartu());
        setUrutan((u) => (arah > 0 ? [...u.slice(1), u[0]] : [u[u.length - 1], ...u.slice(0, -1)]));
    }
    useLayoutEffect(() => {
        if (!state.current) return;
        Flip.from(state.current, { targets: kartu(), duration: 0.6, ease: 'power3.out', scale: true });
        state.current = null;
    }, [urutan]);

    const [jalan, setJalan] = useState(false);
    const diam = useRef(false);
    const geserRef = useRef(geser);
    geserRef.current = geser;
    useEffect(() => setJalan(window.matchMedia(MOTION_OK).matches), []);
    useEffect(() => {
        if (!jalan) return;
        let terlihat = false;
        const io = new IntersectionObserver(([e]) => { terlihat = e.isIntersecting; }, { threshold: 0.4 });
        io.observe(akar.current);
        const t = setInterval(() => { if (terlihat && !diam.current) geserRef.current(1); }, 3500);
        return () => { clearInterval(t); io.disconnect(); };
    }, [jalan]);

    const depan = galeri.find((g) => g.id === urutan[0]);
    return (
        <section ref={akar} aria-labelledby="judul-tumpukan" className="overflow-hidden border-t border-line">
            <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-16 lg:grid-cols-2 lg:items-center lg:py-28 xl:px-10">
                <div>
                    <JudulSection id="judul-tumpukan" label="06 · Galeri">Hasil dari kursi kami.</JudulSection>
                    <p className="mt-6 text-mute" aria-live={jalan ? 'off' : 'polite'}>{depan?.name} · {depan?.capster}</p>
                    <div className="mt-6 flex flex-wrap gap-2">
                        <Link href="/galeri" className="btn">Buka galeri</Link>
                        <button type="button" onClick={() => setJalan(!jalan)} className="btn-garis">{jalan ? 'Jeda' : 'Putar'}</button>
                    </div>
                </div>
                <div className="relative mx-auto flex items-center justify-center gap-8" onPointerEnter={() => { diam.current = true; }} onPointerLeave={() => { diam.current = false; }}>
                <button type="button" aria-label="Kartu sebelumnya" onClick={() => geser(-1)} className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full border border-brass hover:bg-brass hover:text-ink lg:inline-flex"><svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
                <div className="relative mx-auto aspect-[4/5] w-[min(16rem,70vw)] lg:w-72">
                    {galeri.map((g) => {
                        const i = urutan.indexOf(g.id);
                        const n = Math.min(i, 3);
                        return (
                            <figure key={g.id} data-flip-id={g.id} aria-hidden={i > 0} className="kartu-tumpuk absolute inset-0 flex flex-col rounded border border-ink bg-cream p-3 text-ink" style={{ zIndex: 10 - i, top: n * -14, left: n * 14, opacity: i > 3 ? 0 : 1 }}>
                                <div className="min-h-0 grow overflow-hidden rounded"><Foto src={g.photo_url} alt={`Potongan ${g.name}`} isi="Foto menyusul" /></div>
                                <figcaption className="judul px-1 pb-1 pt-4 text-3xl">{g.name}</figcaption>
                            </figure>
                        );
                    })}
                </div>
                <button type="button" aria-label="Kartu berikutnya" onClick={() => geser(1)} className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full border border-brass hover:bg-brass hover:text-ink lg:ml-6 lg:inline-flex"><svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
                </div>
            </div>
        </section>
    );
}
