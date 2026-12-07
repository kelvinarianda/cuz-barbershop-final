'use client';

import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

const JALUR = {
    oval: 'M100 20c46 0 68 36 68 88 0 60-32 122-68 122S32 168 32 108c0-52 22-88 68-88Z',
    bulat: 'M100 30c56 0 82 42 82 94s-34 100-82 100-82-48-82-100 26-94 82-94Z',
    kotak: 'M60 26h80c24 0 36 16 36 40v86c0 40-30 78-76 78s-76-38-76-78V66c0-24 12-40 36-40Z',
};
export const BENTUK_WAJAH = (nama = '') => JALUR[Object.keys(JALUR).find((k) => nama.toLowerCase().includes(k))] ?? JALUR.oval;
const titik = [[70, 105], [130, 105], [100, 140], [78, 175], [122, 175], [100, 195], [100, 45], [44, 130], [156, 130]];

export default function PanduanWajah({ bentuk, className = '' }) {
    const el = useRef(null);
    useGSAP(() => {
        gsap.matchMedia().add(MOTION_OK, () => {
            gsap.from('.garis-wajah', { drawSVG: 0, duration: 1.2, ease: 'power3.out' });
            gsap.fromTo('.titik-wajah', { opacity: 0.35 }, { opacity: 1, duration: 0.9, stagger: { each: 0.12, repeat: -1, yoyo: true } });
        });
    }, { dependencies: [bentuk], scope: el, revertOnUpdate: true });
    return (
        <svg ref={el} className={className} viewBox="0 0 200 250" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path className="garis-wajah" d={BENTUK_WAJAH(bentuk)} />
            <path d="M70 105 100 140 130 105ZM78 175l22 20 22-20M100 140v55" strokeWidth="0.7" strokeDasharray="3 4" />
            {titik.map(([x, y]) => <circle key={`${x}-${y}`} className="titik-wajah" cx={x} cy={y} r="3" fill="currentColor" stroke="none" />)}
        </svg>
    );
}
