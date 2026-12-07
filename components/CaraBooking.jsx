'use client';

import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';
import JudulSection from './JudulSection';

const langkah = [
    ['Pilih jam', 'Pilih layanan, capster, dan jam yang masih kosong.', 'M14 10h52v56H14zM14 26h52M28 4v12M52 4v12M28 46l9 9 17-18'],
    ['Bayar online', 'Isi nama dan nomor WA, lalu bayar. Simpan kode bookingmu.', 'M6 18h68v46H6zM6 32h68M16 50h18M52 46h12v8H52z'],
    ['Datang dan duduk', 'Datang sesuai jam yang kamu pilih, tunjukkan kode booking.', 'M26 8h28v12H26zM24 24h32v20H24zM16 36v14h48V36M22 50v8h36v-8M40 58v10M26 72h28'],
];

// Garis penghubung tergambar mengikuti scroll, ikon ikut tergambar saat garis sampai.
export default function CaraBooking() {
    const akar = useRef(null);
    useGSAP(() => {
        gsap.matchMedia().add(MOTION_OK, () => {
            gsap.from('.jalur-cara path', { drawSVG: 0, ease: 'none', scrollTrigger: { trigger: '.langkah-cara', start: 'top 80%', end: 'bottom 55%', scrub: 0.5 } });
            gsap.utils.toArray('.kartu-cara').forEach((k, i) => {
                const tl = gsap.timeline({ scrollTrigger: { trigger: k, start: 'top 82%', once: true }, delay: window.innerWidth >= 1024 ? i * 0.25 : 0 });
                tl.from(k, { y: 60, rotation: i === 1 ? 4 : -4, autoAlpha: 0, duration: 0.8, ease: 'expo.out' })
                    .from(k.querySelector('.ikon-cara path'), { drawSVG: 0, duration: 1 }, 0.2);
            });
            const ikon = gsap.utils.toArray('.ikon-cara');
            const lepas = ikon.map((el) => {
                const k = el.closest('.kartu-cara');
                const masuk = () => gsap.fromTo(el.querySelector('path'), { drawSVG: 0 }, { drawSVG: '100%', duration: 0.9, overwrite: true });
                k.addEventListener('pointerenter', masuk);
                return () => k.removeEventListener('pointerenter', masuk);
            });
            return () => lepas.forEach((f) => f());
        });
    }, { scope: akar });
    return (
        <section ref={akar} id="cara" aria-labelledby="judul-cara">
            <div className="mx-auto max-w-[1200px] px-5 py-16 lg:py-24">
                <JudulSection id="judul-cara" label="01 · Cara booking">Tiga langkah langsung dapat kursi.</JudulSection>
                <div className="langkah-cara relative mt-12 lg:mt-16">
                    <svg className="jalur-cara absolute inset-x-0 -top-6 hidden h-40 w-full text-brass lg:block" viewBox="0 0 1200 160" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M0 90C150 -20 260 190 420 80S760 -10 820 90 1060 170 1200 40" /></svg>
                    <ol className="relative grid gap-5 lg:grid-cols-3 lg:gap-8">
                        {langkah.map(([nama, isi, d], i) => (
                            <li key={nama} className="kartu-cara flex gap-4 rounded-[1.5rem] border border-line-2 bg-ink-2 p-5 hover:border-brass lg:block lg:p-7">
                                <div className="lg:flex lg:items-start lg:justify-between"><svg className="ikon-cara h-14 w-14 shrink-0 text-brass lg:h-20 lg:w-20" viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg><span className="judul hidden text-5xl text-mute lg:block" aria-hidden="true">{i + 1}</span></div>
                                <div className="min-w-0"><p className="label text-brass lg:hidden" aria-hidden="true">Langkah {i + 1}</p><h3 className="judul mt-1 text-3xl lg:mt-8">{nama}</h3><p className="mt-2 leading-relaxed text-mute lg:mt-3">{isi}</p></div>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
}
