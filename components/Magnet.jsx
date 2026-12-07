'use client';

import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

// Isi ikut tertarik ke kursor. Hanya untuk mouse; dipakai hemat di ajakan utama.
export default function Magnet({ children, className = '' }) {
    const el = useRef(null);
    useGSAP(() => {
        gsap.matchMedia().add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
            const node = el.current;
            const isi = node.firstElementChild;
            const gerak = (e) => {
                const r = node.getBoundingClientRect();
                gsap.to(isi, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
            };
            const lepas = () => gsap.to(isi, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
            node.addEventListener('pointermove', gerak);
            node.addEventListener('pointerleave', lepas);
            return () => { node.removeEventListener('pointermove', gerak); node.removeEventListener('pointerleave', lepas); };
        });
    });
    return <span ref={el} className={`inline-grid ${className}`}>{children}</span>;
}
