'use client';

import { useEffect, useRef, useState } from 'react';
import { getCapsters, getSlots } from '@/lib/api';
import { bukaBooking } from '@/lib/booking';
import TombolWA from './TombolWA';
import { usePathname } from 'next/navigation';
import { getServices } from '@/lib/api';
import { durasi, rupiah } from '@/lib/format';
import { infoToko, linkWA } from '@/lib/infoToko';

const SAPAAN = 'Halo! Aku asisten Cuz. Mau tanya harga, jam buka, atau cari jadwal kosong?';
const CADANGAN = `Maaf, asisten sedang tidak bisa menjawab. Kamu tetap bisa booking lewat tombol Booking Sekarang, atau tanya lewat WhatsApp ${infoToko.waBooking}.`;
const MAKS = 20;
const KUNCI = 'cuz-chat-jumlah';
const tanggalValid = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);

function bacaJumlah() {
    try { return Number(sessionStorage.getItem(KUNCI)) || 0; } catch { return 0; }
}
function simpanJumlah(n) {
    try { sessionStorage.setItem(KUNCI, String(n)); } catch {}
}

// Alat dijalankan di browser memakai lib/api, jadi data palsu maupun backend asli sama-sama jalan.
async function jalankanAlat(nama, argumen) {
    if (nama === 'cekSlot') {
        if (!tanggalValid(argumen.date) || !Number.isInteger(argumen.service_id)) return { error: 'Tanggal atau layanan tidak valid' };
        const capsters = await getCapsters();
        const hasil = await Promise.all(capsters.map(async (c) => {
            const slots = await getSlots({ date: argumen.date, capster_id: c.id, service_id: argumen.service_id });
            return { capster_id: c.id, capster: c.name, jam_kosong: slots.filter((s) => s.available).map((s) => s.time) };
        }));
        return { date: argumen.date, service_id: argumen.service_id, capsters: hasil };
    }
    if (nama === 'isiFormBooking') {
        const detail = {};
        if (Number.isInteger(argumen.service_id)) detail.service_id = argumen.service_id;
        if (Number.isInteger(argumen.capster_id)) detail.capster_id = argumen.capster_id;
        if (tanggalValid(argumen.date)) detail.date = argumen.date;
        if (typeof argumen.time === 'string' && /^\d{2}:\d{2}$/.test(argumen.time)) detail.time = argumen.time;
        bukaBooking(detail);
        return { ok: true, catatan: 'Form booking sudah terbuka. Pengunjung yang mengisi data dan membayar.' };
    }
    return { error: 'Alat tidak dikenal' };
}

const CEPAT = [['Harga', 'Berapa harganya?'], ['Jam buka', 'Jam buka kapan?'], ['Jam kosong hari ini', 'Aku mau booking hari ini'], ['Cek gaya', 'Gaya apa yang cocok?'], ['Alamat', 'Di mana alamatnya?']];

// Jawaban tertentu diberi kartu supaya pengunjung bisa langsung bertindak.
function kartuUntuk(isi) {
    const t = isi.toLowerCase();
    if (/harga|berapa|tarif|biaya|layanan/.test(t)) return 'harga';
    if (/booking|pesan|jadwal|kosong|slot/.test(t)) return 'booking';
    if (/gaya|model|wajah/.test(t)) return 'gaya';
    if (/alamat|di mana|dimana|lokasi|jam|buka|tutup/.test(t)) return 'toko';
    return null;
}
const TEKS_KARTU = { harga: 'Ini harga layanan di Cuz. Tekan Booking di layanan yang kamu mau, nanti langsung pilih jam.' };

function Kartu({ jenis, layanan, onTutup }) {
    if (jenis === 'harga') return (
        <ul className="mt-3 grid gap-2">
            {layanan.map((s) => (
                <li key={s.id} className="flex items-center gap-3 rounded-[10px] border border-line bg-ink-2 p-3">
                    <span className="min-w-0 grow"><span className="block truncate font-bold text-cream">{s.name}</span><span className="mt-0.5 block text-xs text-dim"><span className="font-bold text-brass">{rupiah(s.price)}</span> · {durasi(s.duration_minutes)}</span></span>
                    <button type="button" onClick={() => { onTutup(); bukaBooking({ service_id: s.id }); }} className="min-h-9 rounded-full bg-brass px-3 text-xs font-bold text-ink hover:bg-cream">Booking</button>
                </li>
            ))}
        </ul>
    );
    if (jenis === 'booking') return <button type="button" onClick={() => { onTutup(); bukaBooking({}); }} className="mt-3 flex w-fit min-h-10 items-center gap-2 rounded-full bg-brass px-4 text-xs font-bold text-ink hover:bg-cream">Lihat jam kosong<svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>;
    if (jenis === 'gaya') return <a href="/cek-gaya" className="mt-3 flex w-fit min-h-10 items-center gap-2 rounded-full border border-brass px-4 text-xs font-bold text-brass hover:bg-brass hover:text-ink">Buka Cek Gaya</a>;
    if (jenis === 'toko') return (
        <dl className="mt-3 grid gap-1.5 rounded-[10px] border border-line bg-ink-2 p-3 text-xs">
            <div className="flex gap-2"><dt className="w-14 shrink-0 text-dim">Jam</dt><dd className="text-cream">{infoToko.jamBuka}</dd></div>
            <div className="flex gap-2"><dt className="w-14 shrink-0 text-dim">Alamat</dt><dd className="text-cream">{infoToko.alamat}</dd></div>
        </dl>
    );
    return null;
}

// Jawaban pasti untuk pertanyaan umum. Dipakai kalau AI belum diatur atau sedang gangguan.
async function jawabLokal(isi) {
    const t = isi.toLowerCase();
    if (/harga|berapa|tarif|biaya|layanan/.test(t)) return (await getServices()).map((s) => `${s.name}: ${rupiah(s.price)}, ${durasi(s.duration_minutes)}`).join('\n');
    if (/booking|pesan|jadwal|kosong|slot/.test(t)) return 'Tekan Booking Sekarang di kanan atas. Pilih layanan, capster, dan jam, lalu bayar di situ.';
    if (/jam|buka|tutup/.test(t)) return `Jam buka: ${infoToko.jamBuka}.`;
    if (/alamat|di mana|dimana|lokasi/.test(t)) return `Alamat: ${infoToko.alamat}.`;
    if (/gaya|model|wajah/.test(t)) return 'Coba menu Cek Gaya. Kasih satu foto wajah, nanti muncul tiga gaya yang cocok.';
    if (/bayar|qris|transfer|dana|gopay/.test(t)) return 'Pembayaran lewat Midtrans setelah kamu pilih jam. Statusnya bisa dicek pakai kode booking.';
    return null;
}

export default function ChatAsisten() {
    const path = usePathname();
    const [buka, setBuka] = useState(false);
    const [tersembunyi, setTersembunyi] = useState(false); // saat modal booking terbuka
    const [tampil, setTampil] = useState([{ dari: 'asisten', teks: SAPAAN }]);
    const [teks, setTeks] = useState('');
    const [sapa, setSapa] = useState(false);
    const [turun, setTurun] = useState(false); // HP: tombol menyingkir saat menggulir ke bawah
    useEffect(() => {
        let y = window.scrollY;
        let t;
        const gulir = () => {
            const n = window.scrollY;
            if (n > 120 && n > y + 6) setTurun(true);
            else if (n < y - 6 || n <= 120) setTurun(false);
            y = n;
            clearTimeout(t);
            t = setTimeout(() => setTurun(false), 2200);
        };
        window.addEventListener('scroll', gulir, { passive: true });
        return () => { window.removeEventListener('scroll', gulir); clearTimeout(t); };
    }, []);
    const [sibuk, setSibuk] = useState(false);
    const [layanan, setLayanan] = useState([]);
    useEffect(() => { if (buka && !layanan.length) getServices().then(setLayanan).catch(() => {}); }, [buka, layanan.length]);
    const [jumlah, setJumlah] = useState(0);
    const riwayat = useRef([]); // pesan untuk API, hanya di memori tab ini
    const daftar = useRef(null);
    const input = useRef(null);
    const tombol = useRef(null);

    useEffect(() => { setJumlah(bacaJumlah()); }, []);

    useEffect(() => {
        const modal = (e) => setTersembunyi(Boolean(e.detail));
        window.addEventListener('cuz:modal', modal);
        return () => window.removeEventListener('cuz:modal', modal);
    }, []);

    useEffect(() => {
        if (!buka) return;
        if (buka !== 'otomatis') input.current?.focus();
        const esc = (e) => {
            if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
            tutup();
            tombol.current?.focus();
        };
        window.addEventListener('keydown', esc);
        return () => window.removeEventListener('keydown', esc);
    }, [buka]);

    useEffect(() => {
        daftar.current?.scrollTo({ top: daftar.current.scrollHeight });
    }, [tampil, sibuk]);

    // Di halaman Layanan cukup sapaan kecil; panel penuh baru terbuka kalau ditekan supaya tidak menutupi harga.
    useEffect(() => {
        if (path !== '/layanan') { setSapa(false); return; }
        let ditutup = false;
        try { ditutup = sessionStorage.getItem('cuz-chat-tutup') === '1'; } catch {}
        if (ditutup) return;
        const t = setTimeout(() => setSapa(true), 700);
        return () => clearTimeout(t);
    }, [path]);

    function tutup() {
        setBuka(false);
        setSapa(false);
        try { sessionStorage.setItem('cuz-chat-tutup', '1'); } catch {}
    }

    const habis = jumlah >= MAKS;

    async function kirim(e, cepat) {
        e?.preventDefault();
        const isi = (cepat ?? teks).trim();
        if (!isi || sibuk || habis) return;
        const n = jumlah + 1;
        setJumlah(n);
        simpanJumlah(n);
        setTeks('');
        setTampil((t) => [...t, { dari: 'kamu', teks: isi }]);
        riwayat.current.push({ role: 'user', content: isi });
        setSibuk(true);

        try {
            // Maksimal 3 putaran alat per pertanyaan.
            for (let putaran = 0; putaran < 4; putaran++) {
                const res = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ messages: riwayat.current }),
                });
                if (!res.ok) throw new Error(String(res.status));
                const { message } = await res.json();
                riwayat.current.push(message);
                if (!message.tool_calls?.length) {
                    const kartu = kartuUntuk(isi);
                    setTampil((t) => [...t, { dari: 'asisten', teks: TEKS_KARTU[kartu] ?? (message.content?.trim() || CADANGAN), kartu }]);
                    break;
                }
                if (putaran === 3) throw new Error('terlalu banyak putaran');
                for (const panggilan of message.tool_calls) {
                    let argumen = {};
                    try { argumen = JSON.parse(panggilan.function.arguments || '{}'); } catch {}
                    let hasil;
                    try { hasil = await jalankanAlat(panggilan.function.name, argumen); } catch { hasil = { error: 'Jadwal tidak bisa dimuat' }; }
                    riwayat.current.push({ role: 'tool', tool_call_id: panggilan.id, content: JSON.stringify(hasil) });
                }
            }
        } catch {
            // Buang pertanyaan yang gagal supaya riwayat tetap rapi untuk percobaan berikutnya.
            const iUser = riwayat.current.findLastIndex((m) => m.role === 'user');
            riwayat.current = riwayat.current.slice(0, iUser);
            const lokal = await jawabLokal(isi).catch(() => null);
            const kartu = lokal ? kartuUntuk(isi) : null;
            setTampil((t) => [...t, { dari: 'asisten', teks: TEKS_KARTU[kartu] ?? lokal ?? CADANGAN, kartu }]);
        } finally {
            setSibuk(false);
        }
    }

    if (tersembunyi) return null;

    const wa = linkWA('Halo Cuz, aku mau tanya.');
    return (
        <div data-gulir={turun && !buka ? 'turun' : undefined} className="chat-cuz fixed bottom-4 right-4 z-30 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-3 print:hidden">
            {buka && (
                <section id="chat-asisten" role="dialog" aria-label="Asisten Cuz" className="panel-chat flex h-[min(36rem,calc(100dvh-6rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-[18px] border border-line-2 bg-ink text-cream shadow-[0_24px_60px_-12px_rgb(0_0_0/0.7)]">
                    <header className="flex shrink-0 items-center gap-3 border-b border-line bg-[radial-gradient(120%_140%_at_0%_0%,rgba(227,179,107,0.14),transparent_60%)] px-4 py-3.5">
                        <span className="relative shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/cuz-icon-dark.svg" alt="" width="40" height="40" className="h-10 w-10 rounded-full ring-1 ring-brass/50" />
                            <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-ink bg-[#7FD1A5]" />
                        </span>
                        <div className="grow">
                            <p className="judul text-xl leading-none">Asisten Cuz</p>
                            <p className="mt-1 text-xs text-dim">Online · jawaban otomatis, bisa keliru</p>
                        </div>
                        <button type="button" aria-label="Tutup chat" onClick={() => { tutup(); tombol.current?.focus(); }} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-mute hover:bg-line hover:text-cream">
                            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                        </button>
                    </header>
                    <ol ref={daftar} data-lenis-prevent aria-live="polite" className="flex min-h-0 grow flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-5 [scrollbar-width:thin]">
                        {tampil.map((p, i) => (
                            <li key={i} className={`gelembung max-w-[88%] text-sm leading-relaxed ${p.dari === 'kamu' ? 'self-end rounded-[16px] rounded-br-[4px] bg-brass px-4 py-2.5 font-medium text-ink' : 'self-start rounded-[16px] rounded-bl-[4px] border border-line bg-ink-2 px-4 py-3 text-cream'} ${p.kartu === 'harga' ? 'w-[88%]' : ''}`}>
                                <span className="sr-only">{p.dari === 'kamu' ? 'Kamu: ' : 'Asisten: '}</span>
                                <span className="block whitespace-pre-line break-words">{p.teks}</span>
                                {p.kartu && <Kartu jenis={p.kartu} layanan={layanan} onTutup={tutup} />}
                            </li>
                        ))}
                        {sibuk && (
                            <li className="gelembung self-start rounded-[16px] rounded-bl-[4px] border border-line bg-ink-2 px-4 py-3.5" role="status">
                                <span className="sr-only">Asisten mengetik</span>
                                <span aria-hidden="true" className="titik-ketik flex gap-1"><span /><span /><span /></span>
                            </li>
                        )}
                    </ol>
                    <div className="flex shrink-0 gap-2 overflow-x-auto border-t border-line px-4 py-2.5 [mask-image:linear-gradient(90deg,transparent,#000_1rem,#000_calc(100%-1.5rem),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {CEPAT.map(([label, tanya]) => <button key={label} type="button" disabled={sibuk || habis} onClick={() => kirim(null, tanya)} className="h-9 shrink-0 whitespace-nowrap rounded-full border border-line-2 px-3.5 text-xs font-bold text-mute hover:border-brass hover:text-brass disabled:opacity-50">{label}</button>)}
                    </div>
                    <form onSubmit={kirim} className="flex shrink-0 items-center gap-2 border-t border-line bg-ink-2 p-3">
                        <label htmlFor="chat-input" className="sr-only">Tulis pertanyaan</label>
                        <input ref={input} id="chat-input" value={teks} onChange={(e) => setTeks(e.target.value)} maxLength={500} disabled={habis} autoComplete="off" placeholder={habis ? 'Batas 20 pesan tercapai' : 'Tulis pertanyaanmu…'} className="min-h-11 min-w-0 grow rounded-full border border-line bg-ink px-4 text-base text-cream placeholder:text-dim focus:border-brass focus:outline-none sm:text-sm" />
                        <button type="submit" aria-label="Kirim" disabled={sibuk || habis || !teks.trim()} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brass text-ink motion-safe:transition-transform hover:scale-105 disabled:bg-line disabled:text-dim">
                            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                        </button>
                    </form>
                    {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="flex min-h-10 shrink-0 items-center justify-center gap-1.5 bg-ink-2 pb-2 text-xs text-dim hover:text-brass">Butuh orang? <span className="font-bold underline underline-offset-4">Lanjut di WhatsApp</span><span className="sr-only">, buka tab baru</span></a>}
                </section>
            )}
            {!buka && sapa && (
                <div className="flex items-center rounded-[14px] border border-line-2 bg-ink-2 text-cream">
                    <button type="button" onClick={() => setBuka('tekan')} className="min-h-12 py-3 pl-4 text-left text-sm font-bold">Mau tanya soal layanan?</button>
                    <button type="button" aria-label="Tutup sapaan" onClick={tutup} className="inline-flex h-12 w-11 items-center justify-center">
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                    </button>
                </div>
            )}
            {!buka && <TombolWA />}
            <button ref={tombol} type="button" aria-label={buka ? 'Tutup asisten Cuz' : 'Buka asisten Cuz'} aria-expanded={!!buka} aria-controls="chat-asisten" onClick={() => (buka ? tutup() : setBuka('tekan'))} className={`fab-chat h-14 w-14 items-center justify-center rounded-full border border-cream bg-black text-cream shadow-[0_10px_30px_rgb(0_0_0/0.5)] motion-safe:transition-transform motion-safe:duration-300 hover:scale-110 focus-visible:scale-110 ${buka ? 'hidden' : 'inline-flex'}`}>
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5z" /></svg>
            </button>
        </div>
    );
}
