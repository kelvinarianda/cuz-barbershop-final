'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { PAKAI_MOCK } from '@/lib/api';
import { masukAdmin } from '@/lib/sesi';
import DemoMasuk from './DemoMasuk';

const mata = 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z';
const isian = 'mt-2 block min-h-12 w-full rounded-[8px] border border-garis bg-white px-4 placeholder:text-redup aria-[invalid=true]:border-merah';

// Login khusus admin. Pelanggan cukup memakai kode booking di /booking.
export default function Masuk({ foto }) {
    const router = useRouter();
    const [salah, setSalah] = useState({});
    const [lihat, setLihat] = useState(false);

    function masuk(e) {
        e.preventDefault();
        const form = e.currentTarget;
        const email = form.elements.email.value.trim();
        const sandi = form.elements.password.value;
        const s = {
            email: /^\S+@\S+\.\S+$/.test(email) ? undefined : 'Masukkan email dengan format nama@contoh.com.',
            password: sandi ? undefined : 'Masukkan kata sandi.',
        };
        if (!s.email && !s.password) {
            if (masukAdmin(email, sandi)) return router.push('/admin');
            s.umum = 'Email atau kata sandi salah.';
        }
        setSalah(s);
        form.elements[s.email ? 'email' : 'password'].focus();
    }

    return (
        <main data-theme="cuz" className="grid min-h-dvh grow bg-white text-ink lg:grid-cols-2">
            <div className="order-last p-2 lg:sticky lg:top-0 lg:order-first lg:h-dvh"><DemoMasuk foto={foto} /></div>
            <div className="flex flex-col px-5 py-4 lg:px-10">
                <Link href="/" className="inline-flex min-h-11 items-center gap-3 self-start font-medium hover:underline"><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>Kembali</Link>
                <div className="masuk-panel m-auto w-full max-w-sm py-8">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/cuz-icon-dark.svg" alt="Cuz Barbershop" width="72" height="72" className="mx-auto h-18 w-18" />
                    <h1 className="mt-6 text-center text-3xl font-bold">Selamat datang di Cuz</h1>
                    <p className="mt-2 text-center text-redup">Masuk untuk mengelola barbershop.</p>
                    {!PAKAI_MOCK ? <p className="mt-8 text-center">Login belum tersedia. Menunggu backend.</p> : (
                        <form onSubmit={masuk} noValidate className="mt-8 grid gap-5">
                            <div>
                                <label htmlFor="email" className="font-bold">Email</label>
                                <input id="email" name="email" type="email" autoComplete="username" placeholder="Contoh: nama@contoh.com" aria-invalid={!!salah.email} aria-describedby="s-email" onChange={() => setSalah({})} className={isian} />
                                <p id="s-email" role="alert" className="mt-2 text-sm font-medium text-merah empty:hidden">{salah.email}</p>
                            </div>
                            <div>
                                <label htmlFor="password" className="font-bold">Kata sandi</label>
                                <div className="relative">
                                    <input id="password" name="password" type={lihat ? 'text' : 'password'} autoComplete="current-password" placeholder="Masukkan kata sandi" aria-invalid={!!salah.password} aria-describedby="s-sandi" onChange={() => setSalah({})} className={`${isian} pr-14`} />
                                    <button type="button" aria-label={lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} aria-pressed={lihat} onClick={() => setLihat(!lihat)} className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center rounded-[8px] text-redup"><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={mata} />{!lihat && <path d="M4 4l16 16" />}</svg></button>
                                </div>
                                <p id="s-sandi" role="alert" className="mt-2 text-sm font-medium text-merah empty:hidden">{salah.password}</p>
                            </div>
                            <p role="alert" className="rounded-[8px] bg-merah-muda px-4 py-3 text-sm font-medium text-merah empty:hidden">{salah.umum}</p>
                            <button type="submit" className="d-btn d-btn-primary d-btn-block !h-12">Masuk</button>
                        </form>
                    )}
                </div>
            </div>
        </main>
    );
}
