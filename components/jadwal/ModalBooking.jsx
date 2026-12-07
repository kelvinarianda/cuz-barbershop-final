'use client';

import { useEffect, useRef, useState } from 'react';
import JadwalBooking from './JadwalBooking';

export default function ModalBooking() {
    const dialog = useRef(null);
    const nomor = useRef(0);
    const [permintaan, setPermintaan] = useState(null);

    useEffect(() => {
        const buka = (e) => {
            nomor.current += 1;
            setPermintaan({ ...e.detail, nomor: nomor.current });
            if (!dialog.current.open) dialog.current.showModal();
            dialog.current.scrollTop = 0;
            document.documentElement.classList.add('modal-buka');
            window.dispatchEvent(new CustomEvent('cuz:modal', { detail: true }));
        };
        const tutup = () => {
            document.documentElement.classList.remove('modal-buka');
            window.dispatchEvent(new CustomEvent('cuz:modal', { detail: false }));
        };
        const el = dialog.current;
        window.addEventListener('cuz:booking', buka);
        el.addEventListener('close', tutup);
        return () => {
            window.removeEventListener('cuz:booking', buka);
            el.removeEventListener('close', tutup);
            tutup();
        };
    }, []);

    return (
        <dialog
            ref={dialog}
            aria-labelledby="judul-booking"
            data-lenis-prevent
            className="modal-booking m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overflow-x-hidden overscroll-contain bg-ink text-cream lg:m-auto lg:h-[min(56rem,calc(100dvh-3rem))] lg:w-[min(80rem,calc(100%-3rem))] lg:rounded lg:border lg:border-line-2"
        >
            <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line-2 bg-ink px-5 lg:px-8">
                <h2 id="judul-booking" tabIndex={-1} autoFocus className="judul text-3xl focus:outline-none">Booking kursi</h2>
                <button type="button" aria-label="Tutup booking" onClick={() => dialog.current.close()} className="inline-flex h-11 w-11 items-center justify-center hover:text-brass">
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
                </button>
            </div>
            {permintaan && <JadwalBooking permintaan={permintaan} onSelesai={() => dialog.current.close()} />}
        </dialog>
    );
}
