'use client';

import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

// Label kecil + judul yang katanya naik dari balik garis saat digulir.
export default function JudulSection({ id, label, children, terang = false, utama = false }) {
    const H = utama ? 'h1' : 'h2';
    const judul = useRef(null);

    useGSAP(() => {
        gsap.matchMedia().add(MOTION_OK, () => {
            // Gaya Filament: label lalu judul bergeser masuk dari kiri bersama-sama, sekali saja.
            const el = [judul.current.previousElementSibling, judul.current];
            // Isi di bawah judul (paragraf, tombol, daftar kartu) naik menyusul.
            const bawah = [];
            for (let n = judul.current.nextElementSibling; n; n = n.nextElementSibling) bawah.push(n);
            bawah.forEach((n) => { n.dataset.terdaftar = ''; n.classList.remove('muncul-awal'); });
            const tl = gsap.timeline({ scrollTrigger: { trigger: judul.current, start: 'top 90%', once: true } })
                .from(el, { x: -40, autoAlpha: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1 });
            if (bawah.length) tl.from(bawah, { y: 40, autoAlpha: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12 }, 0.2);
        });
    });

    return (
        <>
            <p className={`label ${terang ? 'text-ink' : 'text-brass'}`}>{label}</p>
            <H ref={judul} id={id} className={`judul mt-5 max-w-4xl text-balance ${utama ? 'text-[clamp(2.25rem,7vw,4rem)]' : 'text-[clamp(2rem,6vw,3.5rem)]'}`}>{children}</H>
        </>
    );
}
