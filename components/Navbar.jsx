'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import TombolBooking from './TombolBooking';

const menu = [
    ['/', 'Home'],
    ['/layanan', 'Layanan'],
    ['/tim', 'Capster'],
    ['/cek-gaya', 'Cek Gaya'],
    ['/galeri', 'Galeri'],
    ['/#about', 'Tentang'],
    ['/#kontak', 'Kontak'],
];

export default function Navbar() {
    const [buka, setBuka] = useState(false);
    const tombol = useRef(null);
    const path = usePathname();
    const [bagian, setBagian] = useState('/');
    const aktif = path === '/' ? bagian : path;

    // Di landing, penanda menu mengikuti bagian yang sedang digulir.
    useEffect(() => {
        if (path !== '/') return;
        let tunggu = 0;
        const hitung = () => {
            tunggu = 0;
            const batas = window.innerHeight * 0.4;
            const lewat = [...document.querySelectorAll('[data-nav]')].filter((e) => e.getBoundingClientRect().top <= batas);
            setBagian(lewat.at(-1)?.dataset.nav ?? '/');
        };
        const jadwalkan = () => { tunggu ||= requestAnimationFrame(hitung); };
        hitung();
        window.addEventListener('scroll', jadwalkan, { passive: true });
        window.addEventListener('resize', jadwalkan);
        return () => {
            cancelAnimationFrame(tunggu);
            window.removeEventListener('scroll', jadwalkan);
            window.removeEventListener('resize', jadwalkan);
        };
    }, [path]);

    useEffect(() => {
        if (!buka) return;
        const esc = (e) => {
            if (e.key !== 'Escape') return;
            setBuka(false);
            tombol.current.focus();
        };
        const desktop = window.matchMedia('(min-width: 1280px)');
        const tutup = () => setBuka(false);
        window.addEventListener('keydown', esc);
        desktop.addEventListener('change', tutup);
        return () => {
            window.removeEventListener('keydown', esc);
            desktop.removeEventListener('change', tutup);
        };
    }, [buka]);

    return (
        <>
            {/* #home di luar header sticky supaya link Home selalu kembali ke atas. */}
            <div id="home" aria-hidden="true" />
            <header className="sticky top-0 z-40 border-b border-line bg-ink">
                <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-5 max-[359px]:gap-3 xl:px-10">
                    <Link href="/" className="inline-flex min-h-11 min-w-11 shrink-0 items-center" aria-label="Cuz Barbershop, ke beranda">
                        {/* eslint-disable-next-line @next/next/no-img-element -- SVG kecil, tidak perlu dioptimasi */}
                        <img src="/cuz-logo-dark-horizontal.svg" alt="" width="160" height="40" className="hidden h-10 w-auto sm:block" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/cuz-icon-dark.svg" alt="" width="40" height="40" className="h-10 w-10 sm:hidden" />
                    </Link>

                    <nav className="hidden xl:block" aria-label="Menu utama">
                        <ul className="flex gap-7">
                            {menu.map(([href, nama]) => (
                                <li key={href}>
                                    <Link href={href} aria-current={aktif === href ? (path === href ? 'page' : 'location') : undefined} className="nav-link inline-flex h-16 min-w-11 items-center justify-center text-sm font-bold text-mute hover:text-brass">{nama}</Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="flex items-center gap-2">
                        <Link href="/booking" aria-current={path.startsWith('/booking') ? 'page' : undefined} className="nav-link hidden h-16 items-center px-3 text-sm font-bold text-mute hover:text-brass sm:inline-flex">Cek Booking</Link>
                        <TombolBooking />
                        <button
                            ref={tombol}
                            type="button"
                            className="inline-flex h-11 w-11 shrink-0 items-center justify-center xl:hidden"
                            aria-label={buka ? 'Tutup menu' : 'Buka menu'}
                            aria-expanded={buka}
                            aria-controls="menu-hp"
                            onClick={() => setBuka(!buka)}
                        >
                            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                                <path d={buka ? 'M5 5l14 14M19 5L5 19' : 'M3 8h18M3 16h18'} />
                            </svg>
                        </button>
                    </div>
                </div>

                <nav id="menu-hp" hidden={!buka} aria-label="Menu HP" className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-line bg-ink px-5 xl:hidden">
                    <ul className="divide-y divide-line">
                        {menu.map(([href, nama]) => (
                            <li key={href}>
                                <Link href={href} aria-current={aktif === href ? (path === href ? 'page' : 'location') : undefined} onClick={() => setBuka(false)} className="judul flex aria-[current]:text-brass min-h-14 items-center text-2xl hover:text-brass">{nama}</Link>
                            </li>
                        ))}
                        <li><Link href="/booking" onClick={() => setBuka(false)} className="judul flex min-h-14 items-center text-2xl hover:text-brass">Cek Booking</Link></li>
                    </ul>
                </nav>
            </header>
        </>
    );
}
