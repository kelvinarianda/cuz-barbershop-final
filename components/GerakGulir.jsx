'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { MOTION_OK } from '@/lib/gsap';

// Elemen [data-muncul] di bawah layar disembunyikan dulu, lalu muncul saat terlihat.
// Memakai translate/rotate/scale, jadi tidak bentrok dengan transform milik GSAP.
// Selain [data-muncul], paragraf dan judul kecil di isi halaman ikut muncul sendiri.
// Gaya Filament: begitu bagian masuk layar, teks bergeser dari kiri dan kartu/gambar naik dari bawah,
// bergiliran sedikit demi sedikit. Judul section diurus JudulSection.
const TEKS = ['[data-muncul]', ...['[data-nav]', '#capster', '#harga', '#about', '#galeri', '#kontak', '#tanya'].map((x) => `${x} :is(p, h3, ul > li, figure, .d-btn, .btn, .btn-garis):not([role], [aria-hidden] *, .sr-only, li[data-muncul] *, li *, .hero-foto *, #judul-hero ~ *, .label, .judul, .snap-center, .snap-center *)`)].map((x) => `${x}:not([data-terdaftar])`).join(',');

export default function GerakGulir() {
    const path = usePathname();
    // Tautan seperti /#kontak: isi landing dimuat bertahap, jadi posisinya dibetulkan beberapa kali.
    useEffect(() => {
        const id = decodeURIComponent(location.hash.slice(1));
        if (!id) return;
        let henti = false;
        const stop = () => { henti = true; };
        const ke = () => { if (!henti) document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' }); };
        const t = [50, 400, 900, 1600].map((ms) => setTimeout(ke, ms));
        for (const e of ['wheel', 'touchstart', 'keydown']) window.addEventListener(e, stop, { once: true, passive: true });
        return () => { t.forEach(clearTimeout); for (const e of ['wheel', 'touchstart', 'keydown']) window.removeEventListener(e, stop); };
    }, [path]);
    useEffect(() => {
        if (!window.matchMedia(MOTION_OK).matches) return;
        const io = new IntersectionObserver((isi) => isi.filter((e) => e.isIntersecting).forEach((e, i) => {
            // Yang masuk bersamaan bergerak bergiliran.
            e.target.style.transitionDelay = `${Math.min(i, 6) * 90}ms`;
            e.target.classList.add('muncul-jalan');
            e.target.classList.remove('muncul-awal');
            io.unobserve(e.target);
            setTimeout(() => { e.target.style.transitionDelay = ''; }, 1800);
        }), { rootMargin: '0px 0px -10% 0px' });
        const daftar = () => document.querySelectorAll(TEKS).forEach((el) => {
            el.dataset.terdaftar = '';
            // Isi carousel geser samping tidak pernah 'masuk' layar dari bawah, jadi jangan disembunyikan.
            if (el.closest('.snap-center')) return;
            if (el.getBoundingClientRect().top < window.innerHeight * 0.95) return;
            el.classList.add('muncul-awal');
            io.observe(el);
        });
        daftar();
        const mo = new MutationObserver(daftar);
        mo.observe(document.body, { childList: true, subtree: true });
        return () => { mo.disconnect(); io.disconnect(); document.querySelectorAll('.muncul-awal').forEach((e) => e.classList.remove('muncul-awal')); };
    }, [path]);
    return null;
}
