'use client';

import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';
import Foto from './Foto';

const BENTUK = { lengkung: 'rounded-[2rem]', busur: 'rounded-t-full rounded-b-[2rem]', oval: 'rounded-full' };

// Foto berbingkai kuningan. Miring mengikuti kursor; `ambang` membuatnya mengambang pelan.
export default function Bingkai({ foto, bentuk = 'lengkung', ambang = 0, className = '' }) {
    const el = useRef(null);
    useGSAP(() => {
        const isi = el.current.firstElementChild;
        const mm = gsap.matchMedia();
        if (ambang) mm.add(MOTION_OK, () => { gsap.to(el.current, { y: ambang, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1 }); });
        mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
            const rx = gsap.quickTo(isi, 'rotationX', { duration: 0.5 });
            const ry = gsap.quickTo(isi, 'rotationY', { duration: 0.5 });
            gsap.set(isi, { transformPerspective: 800 });
            const gerak = (e) => {
                const r = el.current.getBoundingClientRect();
                rx(((e.clientY - r.top) / r.height - 0.5) * -10);
                ry(((e.clientX - r.left) / r.width - 0.5) * 10);
            };
            const lepas = () => { rx(0); ry(0); };
            const node = el.current;
            node.addEventListener('pointermove', gerak);
            node.addEventListener('pointerleave', lepas);
            return () => { node.removeEventListener('pointermove', gerak); node.removeEventListener('pointerleave', lepas); };
        });
    });
    return (
        <div ref={el} className={className}>
            <div className={`group h-full w-full border border-brass p-2 ${BENTUK[bentuk]}`}>
                <div className={`h-full w-full overflow-hidden ${BENTUK[bentuk]}`}>
                    <div className="h-full w-full motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"><Foto {...foto} /></div>
                </div>
            </div>
        </div>
    );
}
