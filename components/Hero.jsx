'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { gsap, useGSAP, SplitText, MOTION_OK } from '@/lib/gsap';
import Foto from './Foto';
import { useSlide } from './useSlide';
import Magnet from './Magnet';
import TiangBarber from './TiangBarber';
import TombolBooking from './TombolBooking';

export default function Hero({ foto }) {
    const [n, , , setJalan] = useSlide(foto.length, 5000);
    const akar = useRef(null);
    const judul = useRef(null);

    useGSAP((_, contextSafe) => {
        const el = judul.current;
        if (!window.matchMedia(MOTION_OK).matches) return;

        let split;
        let huruf;
        let batal = false;
        let gerak = () => {};
        const pulang = () => huruf && gsap.to(huruf.chars, { y: 0, duration: 0.6, overwrite: 'auto' });

        // Huruf naik sedikit di dekat kursor. Hanya untuk mouse.
        const hidupkan = contextSafe(() => {
            split.revert();
            if (batal || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
            huruf = SplitText.create(el, { type: 'words,chars' });
            const ke = huruf.chars.map((c) => gsap.quickTo(c, 'y', { duration: 0.4, ease: 'power3.out' }));
            gerak = (e) => huruf.chars.forEach((c, i) => {
                const r = c.parentElement.getBoundingClientRect();
                const x = r.left + c.offsetLeft - c.parentElement.offsetLeft + c.offsetWidth / 2;
                const jarak = Math.hypot(e.clientX - x, e.clientY - (r.top + r.height / 2));
                ke[i](-Math.max(0, 1 - jarak / 180) * 22);
            });
            el.addEventListener('pointermove', gerak);
            el.addEventListener('pointerleave', pulang);
        });

        const animasi = contextSafe(() => {
            if (batal) return;
            split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'baris' });
            gsap.set(el, { visibility: 'visible' });
            gsap.from(split.lines, { yPercent: 115, duration: 0.9, ease: 'expo.out', stagger: 0.08, onComplete: hidupkan });
        });

        // Font harus siap dulu agar pemecahan baris tepat.
        const mulai = () => document.fonts.ready.then(animasi);
        if (document.documentElement.dataset.intro === 'putar') window.addEventListener('cuz:intro-selesai', mulai, { once: true });
        else mulai();

        gsap.to('.hero-foto', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: akar.current, start: 'top top', end: 'bottom top', scrub: true } });

        return () => {
            batal = true;
            window.removeEventListener('cuz:intro-selesai', mulai);
            el.removeEventListener('pointermove', gerak);
            el.removeEventListener('pointerleave', pulang);
            split?.revert();
            huruf?.revert();
        };
    }, { scope: akar });

    return (
        <section ref={akar} aria-labelledby="judul-hero" className="relative overflow-hidden">
            <div className="relative mx-auto flex max-w-[1440px] flex-col px-5 pb-12 pt-8 lg:min-h-[calc(100svh-8.5rem)] lg:justify-end lg:pb-14 xl:px-10">
                <div className="relative z-10 lg:max-w-[52%]">
                    <p className="label text-brass">Barbershop · Padang</p>
                    <h1 ref={judul} id="judul-hero" className="hero-judul judul mt-6 text-[clamp(2.5rem,12vw,4.75rem)] lg:whitespace-nowrap lg:text-[min(6.4vw,12svh,6rem)]">
                        {/* Baris diatur manual: ekor koma menabrak huruf T kalau "datang tepat" satu baris. */}
                        Potong rapi,<br /> datang<br /> tepat waktu.
                    </h1>
                    <p className="mt-6 max-w-md text-base leading-relaxed text-mute lg:text-lg">Pilih capster dan jam yang cocok, bayar online, lalu datang sesuai jadwalmu.</p>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                        <Magnet><TombolBooking className="btn !min-h-12 px-7" /></Magnet>
                        <Link href="/cek-gaya" className="btn-garis !min-h-12 px-7">Cek gaya rambutmu</Link>
                    </div>
                </div>

                <div onPointerEnter={() => setJalan(false)} onPointerLeave={() => setJalan(window.matchMedia(MOTION_OK).matches)} className="relative mt-10 lg:absolute lg:bottom-14 lg:right-5 lg:top-8 lg:mt-0 lg:w-[40%] xl:right-10">
                    <div className="aspect-[4/5] overflow-hidden rounded-[2.5rem] lg:aspect-auto lg:h-full">
                        <div className="hero-foto h-[108%] lg:-mt-[8%] lg:h-[116%]"><div className="relative h-full">{foto.map((f, i) => <div key={f.isi} aria-hidden={i !== n} className={`absolute inset-0 motion-safe:transition-opacity motion-safe:duration-1000 ${i === n ? 'opacity-100' : 'opacity-0'}`}><div key={i === n} className={`h-full ${i === n ? 'dorong' : ''}`}><Foto {...f} /></div></div>)}</div></div>
                    </div>
                    <TiangBarber className="absolute -top-4 left-4 h-40 lg:-left-10 lg:top-10 lg:h-72" />
                    <p className="absolute bottom-5 left-5 rounded bg-cream px-5 py-4 text-ink">
                        <span className="label block">Slot kosong hari ini</span>
                        <span className="judul mt-1 block text-2xl">Cek jam kosong</span>
                    </p>
                </div>
            </div>
        </section>
    );
}
