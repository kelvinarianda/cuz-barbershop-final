'use client';

import { useId, useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

export default function TiangBarber({ className = '' }) {
    const el = useRef(null);
    const id = useId();
    useGSAP(() => {
        gsap.matchMedia().add(MOTION_OK, () => {
            gsap.fromTo('.lilitan', { y: 0 }, { y: -90, duration: 3.2, ease: 'none', repeat: -1 });
        });
    }, { scope: el });
    return (
        <svg ref={el} viewBox="0 0 80 420" className={className} aria-hidden="true">
            <defs><clipPath id={id}><rect x="14" y="48" width="52" height="324" /></clipPath></defs>
            <g clipPath={`url(#${id})`}>
                <rect x="14" y="48" width="52" height="324" className="fill-cream" />
                <g className="lilitan">
                    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                        <g key={i} transform={`translate(0 ${i * 90 - 60})`}>
                            <path d="M0 60 L80 0 V32 L0 92 Z" className="fill-ink" />
                            <path d="M0 98 L80 38 V56 L0 116 Z" className="fill-brass" />
                        </g>
                    ))}
                </g>
            </g>
            <g className="fill-ink stroke-brass" strokeWidth="2">
                <rect x="14" y="48" width="52" height="324" fill="none" />
                <rect x="6" y="34" width="68" height="16" /><rect x="6" y="370" width="68" height="16" />
                <circle cx="40" cy="18" r="15" /><path d="M16 386 H64 L54 412 H26 Z" />
            </g>
        </svg>
    );
}
