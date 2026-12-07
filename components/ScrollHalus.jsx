'use client';

import Lenis from 'lenis';
import { useEffect } from 'react';
import { gsap, MOTION_OK, ScrollTrigger } from '@/lib/gsap';

export default function ScrollHalus() {
    useEffect(() => {
        const mq = window.matchMedia(MOTION_OK);
        let lepas = () => {};
        const pasang = () => {
            lepas();
            lepas = () => {};
            if (!mq.matches) return;
            const lenis = new Lenis({ lerp: 0.12, anchors: true });
            const detak = (t) => lenis.raf(t * 1000);
            const modal = (e) => (e.detail ? lenis.stop() : lenis.start());
            lenis.on('scroll', ScrollTrigger.update);
            gsap.ticker.add(detak);
            window.addEventListener('cuz:modal', modal);
            lepas = () => {
                gsap.ticker.remove(detak);
                window.removeEventListener('cuz:modal', modal);
                lenis.destroy();
            };
        };
        pasang();
        mq.addEventListener('change', pasang);
        document.fonts.ready.then(() => ScrollTrigger.refresh());
        return () => { mq.removeEventListener('change', pasang); lepas(); };
    }, []);
    return null;
}
