'use client';

import { useEffect, useState } from 'react';
import Foto from '../Foto';
import { useSlide } from '../useSlide';

const teks = ['Pilih jam dari HP, datang langsung duduk.', 'Bayar lewat QRIS, e-wallet, atau transfer bank.', 'Cek gaya dari satu foto wajah.', 'Pantau semua bookingmu di satu tempat.'];

// Rangkaian foto dengan tampilan jendela bidik kamera.
export default function FilmMasuk({ foto }) {
    const [n, setN, jalan, setJalan] = useSlide(foto.length, 5200);
    const [detik, setDetik] = useState(0);
    useEffect(() => {
        if (!jalan) return;
        const t = setInterval(() => setDetik((d) => d + 1), 1000);
        return () => clearInterval(t);
    }, [jalan]);
    const p = (x) => String(x).padStart(2, '0');
    return (
        <div role="group" aria-roledescription="slider" aria-label="Suasana dan keunggulan Cuz" className="relative min-h-72 overflow-hidden rounded-[8px] bg-ink text-cream lg:min-h-[38rem]">
            <div className="goyang absolute -inset-2">
                {foto.map((f, i) => <div key={f.isi} aria-hidden={i !== n} className={`absolute inset-0 motion-safe:transition-opacity motion-safe:duration-1000 ${i === n ? 'opacity-100' : 'opacity-0'}`}><div key={i === n} className={`h-full ${i === n ? 'dorong' : ''}`}><Foto {...f} /></div></div>)}
            </div>
            <div className="absolute inset-0 bg-ink/45" />
            {['left-5 top-5 border-l border-t', 'right-5 top-5 border-r border-t', 'bottom-5 left-5 border-b border-l', 'bottom-5 right-5 border-b border-r'].map((k) => <span key={k} aria-hidden="true" className={`absolute h-8 w-8 border-cream ${k}`} />)}
            <div aria-hidden="true" className="absolute inset-x-10 top-8 flex items-center justify-between text-sm font-bold"><span className="inline-flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full bg-brass ${jalan ? 'kedip' : ''}`} />{jalan ? 'REC' : 'JEDA'}</span><span className="tabular-nums">00:{p(Math.floor(detik / 60) % 60)}:{p(detik % 60)}</span></div>
            <div className="absolute inset-x-6 bottom-9 sm:inset-x-10">
                <p key={n} className="masuk-panel max-w-md text-xl font-bold lg:text-3xl">{teks[n % teks.length]}</p>
                <div className="mt-3 flex items-center">
                    {foto.map((f, i) => <button key={f.isi} type="button" aria-label={`Adegan ${i + 1}`} aria-current={i === n ? 'true' : undefined} onClick={() => { setN(i); setJalan(false); }} className="inline-flex h-11 w-11 shrink-0 items-center"><span className={`h-0.5 w-9 ${i === n ? 'bg-brass' : 'bg-cream/60'}`} /></button>)}
                    <button type="button" aria-label={jalan ? 'Jeda' : 'Putar'} onClick={() => setJalan(!jalan)} className="ml-auto inline-flex h-11 w-11 shrink-0 items-center justify-center"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={jalan ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4l13 8-13 8z'} /></svg></button>
                </div>
            </div>
        </div>
    );
}
