'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { BILAH_A, BILAH_B, CINCIN_A, CINCIN_B, HURUF_C, HURUF_U, HURUF_Z, LABEL, LABEL_POS, POROS } from '@/lib/logo';

export default function Intro() {
    const panel = useRef(null);
    const timeline = useRef(null);

    function selesai() {
        timeline.current?.kill();
        const html = document.documentElement;
        if (html.dataset.intro !== 'putar') return;
        html.dataset.intro = 'selesai';
        window.dispatchEvent(new Event('cuz:intro-selesai'));
    }

    useGSAP(() => {
        if (document.documentElement.dataset.intro !== 'putar') return;

        // Koneksi sangat lambat: cadangan CSS sudah menutup intro, jangan putar lagi.
        if (getComputedStyle(panel.current).visibility === 'hidden') return selesai();

        gsap.set(panel.current, { animation: 'none' });
        gsap.set('.intro-isi', { visibility: 'visible' });

        // Total ±2,5 detik. Batas keras menjaga tetap < 3 detik walau browser tersendat.
        const batas = setTimeout(selesai, 2700);
        const poros = `${POROS[0]} ${POROS[1]}`;
        timeline.current = gsap.timeline({ onComplete: selesai })
            // 1. Gunting turun dalam keadaan terbuka...
            .fromTo('.intro-gunting', { y: -70, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: 'power3.out' }, 0)
            .fromTo('.bilah-a', { rotation: -16, svgOrigin: poros }, { rotation: 0, duration: 0.35, ease: 'back.out(2)' }, 0.4)
            // ...lalu bilahnya menutup (memotong).
            .fromTo('.bilah-b', { rotation: 16, svgOrigin: poros }, { rotation: 0, duration: 0.35, ease: 'back.out(2)' }, 0.4)
            // 2. Huruf CUZ digambar garis demi garis, lalu terisi.
            .fromTo('.intro-huruf path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.9, ease: 'power2.inOut', stagger: 0.12 }, 0.3)
            .fromTo('.intro-huruf', { fillOpacity: 0 }, { fillOpacity: 1, duration: 0.4, ease: 'power1.out' }, 1.15)
            // 3. BARBERSHOP muncul pelan.
            .fromTo('.intro-label', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 1.3)
            // Logo utuh ditahan sebentar supaya BARBERSHOP sempat terbaca.
            .to(panel.current, { yPercent: -100, duration: 0.45, ease: 'expo.inOut' }, 2.1);

        const esc = (e) => e.key === 'Escape' && selesai();
        window.addEventListener('keydown', esc);

        // Pengguna menyalakan reduced motion di tengah intro.
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        mq.addEventListener('change', selesai);
        return () => {
            clearTimeout(batas);
            window.removeEventListener('keydown', esc);
            mq.removeEventListener('change', selesai);
        };
    }, { scope: panel });

    return (
        <div ref={panel} className="intro fixed inset-0 z-[60] place-items-center border-b border-brass bg-ink">
            <div className="intro-isi px-6" aria-hidden="true">
                {/* Sama dengan public/cuz-logo-dark.svg, dipisah per bagian supaya bisa dianimasikan. */}
                <svg className="h-auto w-[min(17rem,70vw)] overflow-visible" viewBox="-12 -12 228 214">
                    <g className="intro-huruf fill-cream" stroke="#F4EDE1" strokeWidth="1.6" strokeLinejoin="round" fillOpacity="0">
                        <path d={HURUF_C} /><path d={HURUF_U} /><path d={HURUF_Z} />
                    </g>
                    <g className="intro-gunting">
                        <g className="bilah-a">
                            <circle cx={CINCIN_A[0]} cy={CINCIN_A[1]} r="7.5" fill="none" stroke="#E3B36B" strokeWidth="4.5" />
                            <path d={BILAH_A} fill="#E3B36B" />
                        </g>
                        <g className="bilah-b">
                            <circle cx={CINCIN_B[0]} cy={CINCIN_B[1]} r="7.5" fill="none" stroke="#E3B36B" strokeWidth="4.5" />
                            <path d={BILAH_B} fill="#E3B36B" />
                        </g>
                        <circle cx={POROS[0]} cy={POROS[1]} r="3.4" fill="#121110" stroke="#E3B36B" strokeWidth="2" />
                    </g>
                    {/* Posisi di <g>, animasi di <path>: GSAP menimpa atribut transform elemen yang dianimasikan. */}
                    <g transform={`translate(${LABEL_POS[0]} ${LABEL_POS[1]})`}>
                        <path className="intro-label" d={LABEL} fill="#E3B36B" />
                    </g>
                </svg>
            </div>
            <button type="button" onClick={selesai} className="absolute bottom-6 right-5 inline-flex min-h-11 items-center px-4 text-sm font-bold text-cream underline underline-offset-4 hover:text-brass">
                Lewati
            </button>
        </div>
    );
}
