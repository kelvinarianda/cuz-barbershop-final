'use client';

import { useEffect, useRef, useState } from 'react';
import { getCapsters, getServices } from '@/lib/api';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

export function Angka({ nilai, className = '' }) {
    const el = useRef(null);
    useGSAP(() => {
        if (!window.matchMedia(MOTION_OK).matches) { el.current.textContent = nilai; return; }
        const x = { n: 0 };
        gsap.to(x, { n: nilai, duration: 1.2, ease: 'power3.out', onUpdate: () => { el.current.textContent = Math.round(x.n); }, scrollTrigger: { trigger: el.current, start: 'top 92%', once: true } });
    }, { dependencies: [nilai], revertOnUpdate: true });
    return <><span className="sr-only">{nilai}</span><span ref={el} aria-hidden="true" className={className}>0</span></>;
}

// Semua angka dihitung dari data dan fitur yang ada, bukan klaim.
export default function Penghitung() {
    const [data, setData] = useState(null);
    useEffect(() => {
        let batal = false;
        Promise.all([getCapsters(), getServices()]).then(([c, s]) => !batal && setData([[c.length, 'capster'], [s.length, 'layanan'], [7, 'hari ke depan bisa dipesan'], [3, 'saran gaya per foto']])).catch(() => {});
        return () => { batal = true; };
    }, []);
    return (
        <dl className="grid min-h-28 grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
            {data?.map(([n, t]) => <div key={t} className="flex flex-col-reverse"><dt className="mt-2 text-mute">{t}</dt><dd className="judul text-6xl text-brass"><Angka nilai={n} /></dd></div>)}
        </dl>
    );
}
