'use client';

import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';
import Foto from '../Foto';
import PanduanWajah from '../PanduanWajah';
import { useSlide } from '../useSlide';

const MS = 6000;
const tab = [['Booking', 'Semua kursi dalam satu layar', 'Lihat jam yang kosong dan yang terisi tiap capster.'], ['Bayar', 'Bayar, lalu statusnya ikut berubah', 'QRIS, e-wallet, dan transfer bank lewat Midtrans.'], ['Cek Gaya', 'Satu foto, tiga saran gaya', 'Pelanggan datang dengan gaya yang sudah dipilih.'], ['Jadwal', 'Atur libur tanpa ribet', 'Tutup jam atau liburkan capster dari satu tempat.']];
const Jendela = ({ judul, children, className = '' }) => (
    <div className={`lapis flex flex-col overflow-hidden rounded-[10px] bg-kertas text-ink ${className}`}><div className="flex items-center gap-1.5 bg-ink px-4 py-3 text-cream"><i className="h-2.5 w-2.5 rounded-full bg-brass" /><i className="h-2.5 w-2.5 rounded-full bg-brass/60" /><i className="h-2.5 w-2.5 rounded-full bg-brass/30" /><span className="ml-2 text-xs font-bold">{judul}</span></div><div className="min-h-0 grow">{children}</div></div>
);

// Peragaan produk yang memenuhi sisi kiri. Semua isinya elemen, bukan video.
export default function DemoMasuk({ foto }) {
    const akar = useRef(null);
    const [n, setN, jalan, setJalan] = useSlide(tab.length, MS);
    useGSAP(() => {
        if (!window.matchMedia(MOTION_OK).matches) return;
        const ada = (q) => akar.current.querySelector(q);
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        tl.from('.lapis', { y: 60, autoAlpha: 0, duration: 0.9, stagger: 0.15 });
        if (ada('.butir')) tl.from('.butir', { scale: 0.6, autoAlpha: 0, duration: 0.4, stagger: 0.06 }, 0.4);
        if (ada('.kabel')) tl.from('.kabel', { drawSVG: 0, duration: 1.2, stagger: 0.2 }, 0.4);
        if (ada('.pilih')) tl.to('.pilih', { backgroundColor: '#E3B36B', duration: 0.4 }, 2);
        if (ada('.kursor')) tl.from('.kursor', { x: 160, y: 130, autoAlpha: 0, duration: 1.2, ease: 'power3.inOut' }, 0.8).to('.kursor', { scale: 0.8, duration: 0.15, yoyo: true, repeat: 1 }, 2);
        if (ada('.lunas')) tl.to('.tunggu', { autoAlpha: 0, duration: 0.3 }, 2.4).fromTo('.lunas', { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.6 }, 2.5).from('.lunas path', { drawSVG: 0, duration: 0.7 }, 2.7);
        if (ada('.sinar')) tl.fromTo('.sinar', { top: '0%' }, { top: '100%', duration: 1.5, ease: 'power1.inOut', yoyo: true, repeat: 2 }, 0.6);
        if (ada('.geser')) tl.to('.geser', { x: 20, duration: 0.4 }, 1.8).to('.rel-geser', { backgroundColor: '#E3B36B', duration: 0.4 }, 1.8).to('.tutup', { autoAlpha: 0.35, duration: 0.5, stagger: 0.08 }, 2);
    }, { dependencies: [n], scope: akar, revertOnUpdate: true });

    const kursor = <svg className="kursor absolute z-10 h-8 w-8 text-ink" viewBox="0 0 24 24" fill="currentColor" stroke="#fff" strokeWidth="1.5" aria-hidden="true"><path d="M4 3l15 8-6 2-3 7z" /></svg>;
    return (
        <div ref={akar} className="relative flex h-full min-h-[34rem] flex-col overflow-hidden rounded-[12px] bg-ink text-cream">
            <div className="absolute inset-0 opacity-70" aria-hidden="true"><div key={n} className="dorong h-full"><Foto {...foto[n % foto.length]} /></div></div>
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-brass/20" aria-hidden="true" />
            <div key={`d${n}`} aria-hidden="true" className="relative grow overflow-hidden">
                {n === 0 && <div className="absolute inset-x-[5%] bottom-[4%] top-[5%]"><Jendela className="h-full" judul="Booking hari ini"><div className="relative grid h-full auto-rows-fr grid-cols-[3.5rem_repeat(3,1fr)] gap-2 p-4 text-center text-sm">{['', 'Fahmi', 'Kelvin', 'Pita'].map((x) => <b key={x} className="self-center">{x}</b>)}{['10:00', '11:00', '12:00', '13:00', '14:00'].map((j, i) => [<b key={j} className="self-center text-left">{j}</b>, ...[0, 1, 2].map((k) => <span key={j + k} className={`butir flex items-center justify-center rounded-[6px] ${i === 2 && k === 1 ? 'pilih border border-garis bg-white font-bold' : (i + k) % 3 === 1 ? 'bg-garis text-redup' : 'border border-brass/40 bg-brass/10'}`}>{i === 2 && k === 1 ? 'Dipilih' : (i + k) % 3 === 1 ? 'Terisi' : 'Kosong'}</span>)])}<span className="absolute left-[58%] top-[58%]">{kursor}</span></div></Jendela></div>}
                {n === 1 && <><svg className="absolute inset-0 h-full w-full text-brass" viewBox="0 0 600 600" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2"><path className="kabel" d="M318 200C430 200 450 220 450 270" /></svg><div className="absolute bottom-[14%] left-[5%] top-[5%] w-[48%]"><Jendela className="h-full" judul="Pembayaran"><div className="flex h-full flex-col p-5"><p className="text-xs text-redup">Total contoh</p><p className="text-3xl font-bold">Rp35.000</p>{['QRIS', 'E-wallet', 'Transfer bank'].map((x, i) => <p key={x} className={`butir mt-3 flex grow items-center rounded-[6px] border border-garis px-4 text-sm font-bold ${i ? 'bg-white' : 'pilih bg-white'}`}>{x}</p>)}</div></Jendela></div><div className="absolute bottom-[4%] right-[5%] top-[45%] w-[48%]"><Jendela className="h-full" judul="Status booking"><div className="relative flex h-full items-center justify-center p-5 text-center"><p className="tunggu absolute font-bold">Menunggu pembayaran</p><div className="lunas motion-reduce:hidden"><svg className="mx-auto h-20 w-20 text-hijau" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20ZM7 12.5l3.5 3.5L17 9" /></svg><p className="mt-3 text-xl font-bold">Lunas</p></div></div></Jendela></div></>}
                {n === 2 && <><svg className="absolute inset-0 h-full w-full text-brass" viewBox="0 0 600 600" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2">{[110, 300, 490].map((y) => <path key={y} className="kabel" d={`M306 300C350 300 330 ${y} 384 ${y}`} />)}</svg><div className="lapis absolute bottom-[5%] left-[5%] top-[5%] w-[46%] overflow-hidden rounded-[10px] border border-brass bg-ink-2"><div className="flex h-full items-center justify-center"><PanduanWajah className="h-4/5 text-brass" /></div><span className="sinar absolute inset-x-0 h-0.5 bg-brass motion-reduce:hidden" /></div><div className="absolute bottom-[5%] left-[64%] right-[5%] top-[5%] grid grid-rows-3 gap-[7%]">{['Side Part', 'Low Fade', 'Mid Fade'].map((x) => <p key={x} className="lapis flex items-center rounded-[10px] bg-kertas px-4 font-bold text-ink">{x}</p>)}</div></>}
                {n === 3 && <div className="absolute inset-x-[5%] bottom-[4%] top-[5%]"><Jendela className="h-full" judul="Jadwal capster"><div className="relative flex h-full flex-col p-5"><div className="flex items-center justify-between"><p className="text-lg font-bold">Pita</p><span className="flex items-center gap-3 text-sm">Libur hari ini<span className="rel-geser inline-flex h-7 w-12 rounded-full bg-garis p-1"><span className="geser h-5 w-5 rounded-full bg-white" /></span></span></div><div className="mt-5 grid grow auto-rows-fr grid-cols-3 gap-2 text-center text-sm font-bold">{['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].map((x) => <span key={x} className="butir tutup flex items-center justify-center rounded-[6px] border border-garis bg-white">{x}</span>)}</div><span className="absolute right-8 top-9">{kursor}</span></div></Jendela></div>}
            </div>
            <div className="relative bg-ink/80 px-6 py-5 lg:px-8">
                <div className="min-h-20"><p className="text-2xl font-bold lg:text-3xl">{tab[n][1]}</p><p className="mt-2 text-mute">{tab[n][2]}</p></div>
                <div className="mt-3 flex items-center gap-3">
                    <div className="grid grow grid-cols-4 gap-2 sm:gap-4">{tab.map(([t], i) => <button key={t} type="button" aria-pressed={i === n} onClick={() => setN(i)} className="min-h-11 text-left text-xs font-bold sm:text-sm"><span className={i === n ? '' : 'text-mute'}>{t}</span><span className="mt-2 block h-1 overflow-hidden rounded-full bg-line-2"><span key={`${n}-${jalan}`} className={`block h-full bg-brass ${i === n ? (jalan ? 'isi-tab' : 'w-full') : 'w-0'}`} style={{ animationDuration: `${MS}ms` }} /></span></button>)}</div>
                    <button type="button" aria-label={jalan ? 'Jeda demo' : 'Putar demo'} onClick={() => setJalan(!jalan)} className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-cream"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={jalan ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4l13 8-13 8z'} /></svg></button>
                </div>
            </div>
        </div>
    );
}
