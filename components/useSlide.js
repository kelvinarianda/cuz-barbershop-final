'use client';

import { useEffect, useState } from 'react';
import { MOTION_OK } from '@/lib/gsap';

// Nomor slide yang berganti sendiri. Mati kalau reduced motion aktif.
export function useSlide(jumlah, ms) {
    const [n, setN] = useState(0);
    const [jalan, setJalan] = useState(false);
    useEffect(() => setJalan(window.matchMedia(MOTION_OK).matches), []);
    useEffect(() => {
        if (!jalan || jumlah < 2) return;
        const t = setInterval(() => setN((x) => (x + 1) % jumlah), ms);
        return () => clearInterval(t);
    }, [jalan, jumlah, ms, n]);
    return [n, setN, jalan, setJalan];
}
