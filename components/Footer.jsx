'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Kontak lengkap ada di /kontak, jadi footer hanya profil singkat dan tautan.
export default function Footer() {
    const path = usePathname();
    if (['/cek-gaya'].includes(path)) return null;
    const tautan = [['/layanan', 'Layanan'], ['/tim', 'Capster'], ['/galeri', 'Galeri'], ['/#about', 'Tentang'], ['/#tanya', 'Pertanyaan umum'], ['/#kontak', 'Kontak'], ['/booking', 'Cek booking']];
    return (
        <footer className="bg-brass text-ink">
            <div className="mx-auto max-w-[1200px] px-5 pb-4 pt-6">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
                    <div>
                        <p className="judul text-2xl">Sampai ketemu di kursi.</p>
                        <p className="mt-2 max-w-md text-sm leading-relaxed">Cuz barbershop di Padang. Pilih jam dari HP, bayar online, dan cek gaya rambutmu.</p>
                    </div>
                    <nav aria-label="Footer"><ul className="flex flex-wrap gap-x-5 pr-16 lg:pr-0">{tautan.map(([href, t]) => <li key={href}><Link href={href} className="inline-flex min-h-11 min-w-11 items-center text-sm font-bold underline-offset-4 hover:underline">{t}</Link></li>)}</ul></nav>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 border-t border-ink/25 pb-1 pr-14 pt-3 text-xs font-medium md:pr-0">
                    <p>&copy; {new Date().getFullYear()} Cuz Barbershop, Padang</p>
                    <Link href="/masuk" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">Masuk staf</Link>
                </div>
            </div>
        </footer>
    );
}
