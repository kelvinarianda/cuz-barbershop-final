'use client';

import { useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from '@/lib/gsap';

const gaya = ['Fade', 'Crop', 'Undercut', 'Comma Hair'];
const baris = [...gaya, ...gaya, ...gaya];

export default function Marquee() {
    const el = useRef(null);
    useGSAP(() => {
        gsap.matchMedia().add(MOTION_OK, () => {
            const jalan = gsap.to('.lajur', { xPercent: -50, duration: 36, ease: 'none', repeat: -1 });
            let hover = false;
            const normal = () => gsap.to(jalan, { timeScale: hover ? 0.2 : 1, duration: 0.8, overwrite: true });
            const st = ScrollTrigger.create({
                trigger: el.current, start: 'top bottom', end: 'bottom top',
                onUpdate: (s) => {
                    if (hover) return;
                    gsap.to(jalan, { timeScale: 1 + Math.min(4, Math.abs(s.getVelocity()) / 600), duration: 0.2, overwrite: true, onComplete: normal });
                },
                onToggle: (s) => jalan.paused(!s.isActive),
            });
            const masuk = () => { hover = true; normal(); };
            const keluar = () => { hover = false; normal(); };
            const node = el.current;
            node.addEventListener('pointerenter', masuk);
            node.addEventListener('pointerleave', keluar);
            return () => { st.kill(); node.removeEventListener('pointerenter', masuk); node.removeEventListener('pointerleave', keluar); };
        });
    }, { scope: el });
    return (
        <div ref={el} className="overflow-hidden border-y border-ink bg-brass py-5 text-ink">
            <p className="sr-only">Gaya di Cuz: {gaya.join(', ')}</p>
            <div className="lajur flex w-max" aria-hidden="true">
                {[0, 1].map((n) => (
                    <div key={n} className="flex shrink-0">
                        {baris.map((g, i) => <span key={i} className="judul flex items-center whitespace-nowrap text-3xl leading-display lg:text-4xl lg:leading-display">{g}<span className="mx-6 inline-block h-3 w-3 rotate-45 bg-ink lg:mx-10" /></span>)}
                    </div>
                ))}
            </div>
        </div>
    );
}
