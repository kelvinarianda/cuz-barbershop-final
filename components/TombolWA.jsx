'use client';

import { useState } from 'react';
import { linkWA } from '@/lib/infoToko';

export function IkonWA({ className = 'h-7 w-7' }) {
    return <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.8-1.2A9.4 9.4 0 1 0 12 2.5Zm0 1.7a7.7 7.7 0 1 1-4 14.3l-.3-.2-2.7.7.7-2.6-.2-.3A7.7 7.7 0 0 1 12 4.2ZM8.8 7.4c-.2 0-.5 0-.8.4-.3.3-1 1-1 2.3s1 2.7 1.1 2.8c.1.2 1.9 3 4.7 4.1 2.3.9 2.8.7 3.3.7.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.2.2-1.3l-.5-.3-1.7-.8c-.2-.1-.4-.1-.6.2l-.8 1c-.1.1-.3.2-.5.1-.3-.1-1.1-.4-2-1.3-.8-.7-1.3-1.5-1.4-1.8-.2-.2 0-.4.1-.5l.4-.5.2-.4v-.4l-.8-1.8c-.2-.6-.4-.5-.6-.5z" /></svg>;
}

export default function TombolWA() {
    const [info, setInfo] = useState(false);
    const href = linkWA('Halo Cuz, aku mau tanya.');
    const gaya = 'fab-wa inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#1FA855] text-ink motion-safe:transition-transform motion-safe:hover:scale-105';
    if (href) return <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat admin di WhatsApp, tab baru" className={gaya}><IkonWA /></a>;
    return (
        <div className="flex items-center gap-2">
            <p role="status" className={info ? 'max-w-56 rounded bg-white px-4 py-3 text-sm text-ink' : 'sr-only'}>{info ? 'Nomor WhatsApp Cuz belum diisi.' : ''}</p>
            <button type="button" aria-label="Chat admin di WhatsApp" onClick={() => setInfo(!info)} className={gaya}><IkonWA /></button>
        </div>
    );
}
