'use client';

import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';
import { BENTUK_WAJAH } from './PanduanWajah';

// Ilustrasi kepala dengan gaya rambut yang disarankan. Ini gambaran bentuk potongan,
// bukan foto pengguna yang diedit. Koordinat mengikuti PanduanWajah (viewBox 200 x 250).
const RAMBUT = {
    'side part': { atas: 'M30 104C26 46 56 6 104 6c40 0 64 22 68 62 2 14 0 26-4 36-6-26-20-46-44-54l-20 6c-30 4-50 22-74 48Z', garis: 'M78 12 72 54' },
    'low fade': { atas: 'M44 70C44 26 70 0 110 2c34 2 56 22 52 58-24-14-60-16-88-6-12 4-22 10-30 16Z', sisi: 'M32 110c-2-28 4-40 12-44v44Zm136 0c2-28-4-40-12-44v44Z' },
    'mid fade': { atas: 'M46 64C48 30 72 12 104 12c30 0 52 16 52 48-26-10-58-10-82-4-10 2-20 4-28 8Z', sisi: 'M34 92c0-14 4-24 12-28v28Zm132 0c0-14-4-24-12-28v28Z' },
    'skin fade': { atas: 'M48 60C50 28 74 12 104 12c28 0 50 14 50 44-26-8-56-8-78-2-10 2-20 4-28 6Z', sisi: 'M38 80c0-8 4-14 10-18v18Zm124 0c0-8-4-14-10-18v18Z' },
    'buzz cut': { atas: 'M34 96C34 50 58 16 100 16s66 34 66 80c-6-22-30-44-66-44S40 74 34 96Z' },
    'comma hair': { atas: 'M32 100C28 44 60 12 102 12c44 0 66 34 64 82-8-22-22-36-40-42 4 18-2 34-18 40 6-12 4-26-6-34-24 8-50 22-70 42Z' },
    'textured crop': { atas: 'M34 92C34 44 62 14 100 14s66 30 66 78c-4-10-10-18-16-22l-6 10-8-12-8 12-8-12-8 12-8-12-8 12-8-12-8 12-8-12-6 10c-8 4-14 12-18 22Z' },
    pompadour: { atas: 'M36 92C30 40 56-8 110-6c44 2 66 30 58 70-2 10-4 20-8 28-10-30-40-48-74-44-24 4-40 20-50 44Z' },
    'line up': { atas: 'M36 94C36 48 60 16 100 16s64 32 64 78l-10-30H46Z', garis: 'M46 64h108' },
};
const BAKU = { atas: 'M32 100C30 46 60 10 100 10s70 36 68 90c-10-28-36-46-68-46S42 72 32 100Z' };
export const rambutUntuk = (nama = '') => {
    const n = nama.toLowerCase();
    return RAMBUT[Object.keys(RAMBUT).find((k) => n.includes(k))] ?? BAKU;
};

export default function IlustrasiGaya({ gaya, bentuk, className = '' }) {
    const el = useRef(null);
    const r = rambutUntuk(gaya);
    // Wajah bulat lebih lebar, jadi rambutnya ikut dilebarkan sedikit.
    const lebar = (bentuk || '').toLowerCase().includes('bulat') ? 1.14 : 1;
    useGSAP(() => {
        gsap.matchMedia().add(MOTION_OK, () => {
            const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
            tl.from('.garis-kepala', { drawSVG: 0, duration: 0.9 })
                .from('.rambut-atas', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.9 }, 0.35)
                .from('.rambut-sisi', { opacity: 0, duration: 0.6 }, 0.7)
                .from('.rambut-garis', { drawSVG: 0, duration: 0.5 }, 1);
        });
    }, { dependencies: [gaya, bentuk], scope: el, revertOnUpdate: true });
    return (
        <svg ref={el} className={className} viewBox="0 -20 200 270" role="img" aria-label={`Ilustrasi potongan ${gaya}`}>
            <defs>
                <linearGradient id="pudar-sisi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#E3B36B" stopOpacity="0.9" />
                    <stop offset="1" stopColor="#E3B36B" stopOpacity="0.05" />
                </linearGradient>
            </defs>
            <path className="garis-kepala" d={BENTUK_WAJAH(bentuk)} fill="#1B1917" stroke="#EDE6DA" strokeWidth="2" />
            {/* Telinga, mata, dan hidung tipis supaya terbaca sebagai kepala */}
            <g fill="none" stroke="#EDE6DA" strokeOpacity="0.45" strokeWidth="1.5">
                <path d="M32 112c-10 0-12 22 2 26M168 112c10 0 12 22-2 26" />
                <path d="M72 116h16M112 116h16M100 128v20l-6 4M88 176c8 6 16 6 24 0" />
            </g>
            <g transform={`translate(100 0) scale(${lebar} 1) translate(-100 0)`}>
                {r.sisi && <path className="rambut-sisi" d={r.sisi} fill="url(#pudar-sisi)" />}
                <path className="rambut-atas" d={r.atas} fill="#E3B36B" />
                {r.garis && <path className="rambut-garis" d={r.garis} fill="none" stroke="#121110" strokeWidth="3" strokeLinecap="round" />}
            </g>
        </svg>
    );
}
