'use client';

import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';
import { rupiah } from '@/lib/format';

// Angka berganti halus saat nilainya berubah. Placeholder langsung diganti tanpa animasi.
export default function Harga({ nilai }) {
    const el = useRef(null);
    const angka = useRef({ n: nilai });

    useGSAP(() => {
        const tampil = () => { el.current.textContent = rupiah(angka.current.n); };
        if (!(nilai > 0 && angka.current.n > 0) || !window.matchMedia(MOTION_OK).matches) {
            angka.current.n = nilai;
            tampil();
            return;
        }
        gsap.to(angka.current, { n: nilai, duration: 0.4, overwrite: true, onUpdate: tampil });
    }, { dependencies: [nilai] });

    return (
        <>
            <span className="sr-only">{rupiah(nilai)}</span>
            <span ref={el} aria-hidden="true" suppressHydrationWarning />
        </>
    );
}
