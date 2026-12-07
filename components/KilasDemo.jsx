'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';
import JudulSection from './JudulSection';
import TombolBooking from './TombolBooking';

const adegan = [['Pilih layanan', 'Harga dan durasinya langsung kelihatan.'], ['Pilih jam', 'Yang terisi tidak bisa ditekan.'], ['Bayar', 'QRIS, e-wallet, atau transfer bank.'], ['Dapat kode', 'Tunjukkan waktu datang.']];
const petak = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00'];

// Peragaan alur dengan elemen asli, bukan video. Berhenti kalau di luar layar atau dijeda.
export default function KilasDemo() {
    const [n, setN] = useState(0);
    const [jalan, setJalan] = useState(false);
    const [terlihat, setTerlihat] = useState(false);
    const layar = useRef(null);
    useEffect(() => {
        setJalan(window.matchMedia(MOTION_OK).matches);
        const io = new IntersectionObserver(([e]) => setTerlihat(e.isIntersecting), { threshold: 0.4 });
        io.observe(layar.current);
        return () => io.disconnect();
    }, []);
    useEffect(() => {
        if (!jalan || !terlihat) return;
        const t = setInterval(() => setN((x) => (x + 1) % adegan.length), 2600);
        return () => clearInterval(t);
    }, [jalan, terlihat, n]);
    useGSAP(() => {
        if (!window.matchMedia(MOTION_OK).matches) return;
        gsap.from('.adegan > *', { y: 16, autoAlpha: 0, duration: 0.5, stagger: 0.07 });
    }, { dependencies: [n], scope: layar, revertOnUpdate: true });

    return (
        <section aria-labelledby="judul-demo">
            <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
                <div>
                    <JudulSection id="judul-demo" label="Kilas demo">Lihat dulu cara pakainya.</JudulSection>
                    <ol className="mt-8 grid gap-2">
                        {adegan.map(([t, isi], i) => (
                            <li key={t}>
                                <button type="button" aria-pressed={n === i} onClick={() => { setN(i); setJalan(false); }} className={`w-full rounded border px-5 py-4 text-left ${n === i ? 'border-brass bg-ink-2' : 'border-transparent hover:bg-ink-2'}`}>
                                    <span className="font-bold">{i + 1}. {t}</span><span className="mt-1 block text-sm text-mute">{isi}</span>
                                </button>
                            </li>
                        ))}
                    </ol>
                    <div className="mt-6 flex flex-wrap gap-3"><TombolBooking>Coba sendiri</TombolBooking><button type="button" onClick={() => setJalan(!jalan)} className="btn-garis">{jalan ? 'Jeda' : 'Putar demo'}</button></div>
                </div>
                <div ref={layar} aria-hidden="true" data-muncul="putar" className="relative mx-auto w-[19rem]">
                    <span className="absolute -left-1 top-28 h-14 w-1 rounded-l bg-dim" /><span className="absolute -left-1 top-48 h-14 w-1 rounded-l bg-dim" /><span className="absolute -right-1 top-36 h-20 w-1 rounded-r bg-dim" />
                    <div className="rounded-[3rem] border border-dim bg-black p-[10px]">
                        <div className="relative flex h-[37rem] flex-col overflow-hidden rounded-[2.4rem] bg-kertas text-ink">
                            <div className="relative flex h-11 shrink-0 items-center justify-between px-7 text-xs font-bold"><span>10:00</span><span className="absolute left-1/2 top-2.5 h-6 w-20 -translate-x-1/2 rounded-full bg-black" /><svg className="h-3 w-6" viewBox="0 0 24 12" fill="none" stroke="currentColor"><rect x=".5" y=".5" width="20" height="11" rx="3" /><rect x="3" y="3" width="13" height="6" rx="1" fill="currentColor" /><path d="M23 4v4" /></svg></div>
                            <div className="px-5 pb-4 pt-2"><div className="flex items-center justify-between"><p className="judul text-2xl">Cuz</p><p className="text-xs text-redup">Langkah {n + 1} dari 4</p></div><div className="mt-3 grid grid-cols-4 gap-1.5">{adegan.map(([t], i) => <span key={t} className="h-1 overflow-hidden rounded-full bg-garis"><span className={`block h-full bg-brass motion-safe:transition-[width] motion-safe:duration-700 ${i <= n ? 'w-full' : 'w-0'}`} /></span>)}</div><p className="mt-5 text-xl font-bold">{adegan[n][0]}</p></div>
                            <div key={n} className="adegan grid content-start gap-2.5 px-5">
                                {n === 0 && [['Potong Rambut', '30 menit', 'Rp35.000'], ['Potong Komplit', '45 menit', 'Rp50.000'], ['Cukur Jenggot', '20 menit', 'Rp25.000']].map(([t, d, h], i) => <div key={t} className={`flex items-center justify-between rounded-[1rem] border bg-white p-4 ${i === 0 ? 'border-ink' : 'border-garis'}`}><div><p className="text-sm font-bold">{t}</p><p className="text-xs text-redup">{d}</p></div><p className="text-sm font-bold">{h}</p></div>)}
                                {n === 1 && <><div className="flex gap-2">{['Fahmi', 'Kelvin', 'Pita'].map((c, i) => <span key={c} className={`rounded-full px-4 py-2 text-xs font-bold ${i ? 'border border-garis bg-white' : 'bg-ink text-cream'}`}>{c}</span>)}</div><div className="mt-2 grid grid-cols-3 gap-2">{[...petak, '16:00', '17:00', '18:00'].map((t, i) => <p key={t} className={`rounded-[0.8rem] py-3.5 text-center text-sm font-bold ${i === 4 ? 'bg-brass' : i % 3 === 1 ? 'bg-garis/50 text-redup line-through' : 'border border-garis bg-white'}`}>{t}</p>)}</div></>}
                                {n === 2 && <><div className="rounded-[1rem] bg-ink p-5 text-cream"><p className="text-xs text-mute">Total</p><p className="mt-1 text-3xl font-bold">Rp35.000</p></div>{['QRIS', 'E-wallet', 'Transfer bank'].map((t, i) => <div key={t} className="flex items-center justify-between rounded-[1rem] border border-garis bg-white p-4 text-sm font-bold">{t}<span className={`h-4 w-4 rounded-full border-4 ${i ? 'border-garis' : 'border-brass'}`} /></div>)}</>}
                                {n === 3 && <div className="mt-4 rounded-[1.5rem] bg-white p-6 text-center"><svg className="mx-auto h-24 w-24 text-emas" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="12" cy="12" r="10" /><path d="M7 12.5l3.5 3.5L17 9" /></svg><p className="mt-4 text-sm text-redup">Contoh kode</p><p className="mt-1 text-2xl font-bold">CUZ-CONTOH</p><p className="mt-5 border-t border-dashed border-garis pt-4 text-sm">Fahmi, 14:00</p></div>}
                            </div>
                            <div className="mt-auto px-5 pb-3"><p className="rounded-full bg-ink py-3.5 text-center text-sm font-bold text-cream">{['Lanjut pilih jam', 'Lanjut bayar', 'Bayar sekarang', 'Simpan kode'][n]}</p><span className="mx-auto mt-3 block h-1 w-28 rounded-full bg-ink" /></div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
