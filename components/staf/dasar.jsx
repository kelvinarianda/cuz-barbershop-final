'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import slots from '@/data/mock/slots.json';
import { PAKAI_MOCK } from '@/lib/api';
import { daftarHari, durasi, rupiah, sekarangWIB, tanggalLengkap } from '@/lib/format';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';
import { keluar, useSesi } from '@/lib/sesi';
import { langganan } from '@/lib/mock/simpanan';
import { alihkanLibur, alihkanSelesai, alihkanTutup, bacaStaf, batalkan } from '@/lib/staf';

export const STATUS = { pending: 'Menunggu bayar', paid: 'Lunas', expired: 'Kedaluwarsa', cancelled: 'Batal' };

// Satu sumber warna status untuk kartu, grid jadwal, dan chip filter.
export const NADA = {
    paid: { teks: 'text-[#7FD1A5]', latar: 'bg-[#7FD1A5]/12', garis: 'bg-[#7FD1A5]', label: 'Lunas' },
    pending: { teks: 'text-brass', latar: 'bg-brass/12', garis: 'bg-brass', label: 'Menunggu bayar' },
    selesai: { teks: 'text-[#8FBCE0]', latar: 'bg-[#8FBCE0]/12', garis: 'bg-[#8FBCE0]', label: 'Selesai' },
    walkin: { teks: 'text-cream', latar: 'bg-cream/10', garis: 'bg-cream', label: 'Datang langsung' },
    cancelled: { teks: 'text-[#E08B7D]', latar: 'bg-[#E08B7D]/10', garis: 'bg-[#E08B7D]', label: 'Batal' },
    expired: { teks: 'text-dim', latar: 'bg-dim/10', garis: 'bg-dim', label: 'Kedaluwarsa' },
};
export const nadaUntuk = (b, data) => (data.selesai.includes(b.booking_code) ? 'selesai' : b.walkin && b.status === 'pending' ? 'walkin' : b.status);

export function useStaf() {
    const [data, setData] = useState(null);
    useEffect(() => {
        const muat = () => setData(bacaStaf());
        muat();
        return langganan(muat);
    }, []);
    return data;
}

export function useHari(jumlah = 7) {
    const [hari, setHari] = useState([]);
    useEffect(() => setHari(daftarHari(jumlah)), [jumlah]);
    return hari;
}

// Jam WIB, diperbarui tiap menit untuk garis "sekarang".
export function useKini() {
    const [kini, setKini] = useState(null);
    useEffect(() => {
        const t = () => setKini(sekarangWIB());
        t();
        const id = setInterval(t, 60_000);
        return () => clearInterval(id);
    }, []);
    return kini;
}

function Ikon({ d: jalur, className = 'h-5 w-5' }) {
    return <svg className={`${className} shrink-0`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={jalur} /></svg>;
}

export function Avatar({ capster, ukuran = 'h-7 w-7' }) {
    if (!capster) return null;
    return capster.photo_url
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={capster.photo_url} alt="" className={`${ukuran} shrink-0 rounded-full object-cover ring-1 ring-line-2`} />
        : <span aria-hidden="true" className={`${ukuran} inline-flex shrink-0 items-center justify-center rounded-full bg-line-2 text-xs font-bold`}>{capster.name.slice(0, 1)}</span>;
}

function Salam() {
    const [s, setS] = useState('');
    useEffect(() => {
        const j = Number(sekarangWIB().time.slice(0, 2));
        setS(j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam');
    }, []);
    return s;
}

// grup: [[judul, [[id, nama, jalur ikon, jumlah]]]]
export function Kerangka({ peran, nama, grup, aktif, onPilih, judul, ket, cari, aksi, children }) {
    const laci = useRef(null);
    const router = useRouter();
    const sesi = useSesi(peran);
    useEffect(() => { if (PAKAI_MOCK && sesi === null) router.replace('/masuk'); }, [sesi, router]);
    if (!PAKAI_MOCK) {
        return <main className="p-6"><h1 className="text-2xl font-bold">{judul}</h1><p className="mt-4 max-w-lg">Panel ini ditutup karena login dari backend belum ada.</p><Link href="/" className="btn mt-6">Ke situs</Link></main>;
    }
    if (!sesi) return <main className="grow bg-ink p-6 text-cream"><p role="status">Memeriksa login…</p></main>;
    const tampil = nama ?? 'Admin Cuz';
    return (
        <div data-theme="cuz" className="panel-staf d-drawer grow bg-ink text-cream lg:d-drawer-open">
            <input ref={laci} id="laci-staf" type="checkbox" aria-label="Buka menu" className="d-drawer-toggle" />
            <div className="d-drawer-content min-w-0">
                <header className="sticky top-0 z-30 flex min-h-16 items-center gap-3 border-b border-line bg-ink/85 px-4 backdrop-blur lg:px-8">
                    <label htmlFor="laci-staf" className="inline-flex h-11 w-11 cursor-pointer items-center justify-center lg:hidden"><span className="sr-only">Menu</span><Ikon d="M3 7h18M3 12h18M3 17h18" /></label>
                    {cari ?? <p className="font-bold">{judul}</p>}
                    <span className="ml-auto" />
                    <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brass text-sm font-bold text-ink sm:inline-flex" aria-hidden="true">{tampil.slice(0, 1).toUpperCase()}</span>
                </header>
                <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-label text-brass"><Salam />, {tampil.split(' ')[0]}</p>
                            <h1 className="judul mt-2 text-5xl">{judul}</h1>
                            {ket && <p className="mt-2 text-sm text-mute">{ket}</p>}
                        </div>
                        {aksi}
                    </div>
                    <div key={aktif ?? judul} className="masuk-panel">{children}</div>
                </main>
            </div>
            <div className="d-drawer-side z-40">
                <label htmlFor="laci-staf" aria-label="Tutup menu" className="d-drawer-overlay" />
                <aside className="flex min-h-full w-64 flex-col border-r border-line bg-[#0A0908] bg-[radial-gradient(120%_40%_at_0%_0%,rgba(227,179,107,0.08),transparent_70%)] p-3 text-cream">
                    <Link href="/" className="inline-flex min-h-14 items-center gap-3 px-3" aria-label="Cuz, ke situs">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/cuz-icon-dark.svg" alt="" className="h-9 w-9 rounded-[8px] ring-1 ring-line-2" />
                        <span><span className="judul block text-2xl">Cuz</span><span className="block text-xs text-dim">{peran === 'admin' ? 'Panel admin' : 'Akunku'}</span></span>
                    </Link>
                    {grup.map(([g, isi]) => (
                        <div key={g} className="mt-6">
                            <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-label text-dim">{g}</p>
                            <ul className="d-menu w-full gap-1 p-0">
                                {isi.map(([id, n, ikon, jumlah]) => (
                                    <li key={id}>
                                        <button type="button" aria-current={aktif === id ? 'page' : undefined} onClick={() => { onPilih(id); laci.current.checked = false; }} className={`relative flex min-h-11 items-center gap-3 rounded-[8px] px-3 font-medium motion-safe:transition-colors ${aktif === id ? 'bg-brass/12 font-bold text-brass hover:bg-brass/15' : 'text-mute hover:bg-line hover:text-cream'}`}>
                                            {aktif === id && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-brass" />}
                                            <Ikon d={ikon} /><span className="grow text-left">{n}</span>{jumlah > 0 && <span className="rounded-full bg-brass px-2 py-0.5 text-xs font-bold text-ink">{jumlah}</span>}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                    <div className="mt-auto rounded-[10px] border border-line p-3">
                        <div className="flex items-center gap-3"><span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brass text-sm font-bold text-ink" aria-hidden="true">{tampil.slice(0, 1)}</span><span className="min-w-0"><span className="block truncate text-sm font-bold">{tampil}</span><span className="block text-xs text-dim">{peran === 'admin' ? 'Admin' : 'Pelanggan'}</span></span></div>
                        <div className="mt-2 flex"><Link href="/" className="inline-flex min-h-11 items-center px-2 text-sm text-mute hover:text-brass">Lihat situs</Link><button type="button" onClick={() => { keluar(); router.replace('/masuk'); }} className="ml-auto min-h-11 px-2 text-sm text-mute hover:text-brass">Keluar</button></div>
                    </div>
                </aside>
            </div>
        </div>
    );
}

export function Kartu({ judul, ket, aksi, children, className = '' }) {
    return (
        <section className={`kartu-staf rounded-[14px] border border-line bg-ink-2 p-5 lg:p-6 ${className}`}>
            {(judul || aksi) && <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-base font-bold">{judul}</h2>{ket && <p className="mt-0.5 text-sm text-dim">{ket}</p>}</div>{aksi}</div>}
            {children}
        </section>
    );
}

// Satu seri, satu warna, angka langsung di batang. Tekan batang untuk membuka harinya.
export function GrafikBooking({ data, onPilih }) {
    const akar = useRef(null);
    const puncak = Math.max(1, ...data.map((x) => x.n));
    useGSAP(() => {
        if (!window.matchMedia(MOTION_OK).matches) return;
        gsap.from('.batang', { scaleY: 0, transformOrigin: 'bottom', duration: 0.8, stagger: 0.06, ease: 'expo.out' });
    }, { scope: akar, dependencies: [data.length] });
    return (
        <div ref={akar}>
            <ul className="mt-4 grid gap-1 sm:hidden">{data.map((x) => <li key={x.date}><button type="button" onClick={() => onPilih(x.date)} aria-label={`${x.lengkap}, ${x.n} booking, buka`} className="grid min-h-11 w-full grid-cols-[4rem_1fr_2rem] items-center gap-2 rounded-[6px] text-left text-sm"><span className="text-dim">{x.tanggal}</span><span className="h-5 rounded-r-[4px] bg-brass" style={{ width: `${(x.n / puncak) * 100}%` }} /><span className="text-right font-bold">{x.n}</span></button></li>)}</ul>
            <div className="mt-4 hidden grid-cols-7 gap-2 sm:grid">
                {data.map((x, i) => (
                    <button key={x.date} type="button" onClick={() => onPilih(x.date)} aria-label={`${x.lengkap}, ${x.n} booking, buka`} className="group flex min-w-0 flex-col items-center rounded-[8px] motion-safe:transition-colors hover:bg-line/50">
                        <span className="flex h-48 w-full flex-col items-center justify-end border-b border-line">
                            <span className="pb-1.5 text-sm font-bold tabular-nums">{x.n || ''}</span>
                            <span className={`batang w-8 max-w-full rounded-t-[6px] motion-safe:transition-colors ${i === 0 ? 'bg-brass' : 'bg-brass/35 group-hover:bg-brass/70'}`} style={{ height: `${(x.n / puncak) * 78}%` }} />
                        </span>
                        <span className={`py-2 text-center text-xs ${i === 0 ? 'font-bold text-brass' : 'text-dim'}`}>{i === 0 ? 'Hari ini' : x.tanggal}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

// Modal formulir daisyUI. Fokus, Esc, dan kembali fokus ditangani <dialog>.
export function ModalForm({ judul, onTutup, onSimpan, children, aksi = 'Simpan' }) {
    const el = useRef(null);
    const [salah, setSalah] = useState('');
    const [sibuk, setSibuk] = useState(false);
    useEffect(() => { el.current.showModal(); }, []);
    async function kirim(e) {
        e.preventDefault();
        if (sibuk) return;
        setSibuk(true);
        const pesan = await onSimpan(new FormData(e.currentTarget));
        setSibuk(false);
        if (pesan) setSalah(pesan);
        else el.current.close();
    }
    return (
        <dialog ref={el} onClose={onTutup} aria-labelledby="judul-form" className="d-modal d-modal-bottom sm:d-modal-middle">
            <div className="d-modal-box rounded-[16px] border border-line-2 bg-ink-2 text-cream">
                <h2 id="judul-form" className="judul text-3xl">{judul}</h2>
                <form onSubmit={kirim} noValidate className="mt-6">
                    <div className="grid gap-4">{children}</div>
                    <div role="alert" className="d-alert d-alert-warning mt-5 font-bold empty:hidden">{salah}</div>
                    <div className="d-modal-action">
                        <button type="button" className="d-btn d-btn-ghost" onClick={() => el.current.close()}>Batal</button>
                        <button type="submit" disabled={sibuk} className="d-btn d-btn-primary">{aksi}</button>
                    </div>
                </form>
            </div>
            <form method="dialog" className="d-modal-backdrop"><button>Tutup</button></form>
        </dialog>
    );
}

export function Kolom({ nama, label, bantuan, pilihan, ...sisa }) {
    const props = { id: `f-${nama}`, name: nama, 'aria-describedby': bantuan ? `b-${nama}` : undefined, ...sisa };
    return (
        <div className="d-fieldset">
            <label htmlFor={props.id} className="d-fieldset-legend text-cream">{label}</label>
            {pilihan ? <select {...props} className="d-select w-full">{pilihan.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
                : sisa.rows ? <textarea {...props} className="d-textarea w-full" /> : <input {...props} className="d-input w-full" />}
            {bantuan && <p id={`b-${nama}`} className="text-sm text-dim">{bantuan}</p>}
        </div>
    );
}

// Deretan hari. jumlah: {date: n} untuk titik kecil penanda ramai.
export function PilihHari({ hari, date, onPilih, jumlah = {} }) {
    return (
        <div role="group" aria-label="Hari" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {hari.map((h) => {
                const pilih = h.date === date;
                return (
                    <button key={h.date} type="button" aria-pressed={pilih} aria-label={`${h.lengkap}, ${jumlah[h.date] ?? 0} booking`} onClick={() => onPilih(h.date)} className={`min-h-16 min-w-[5.5rem] shrink-0 rounded-[10px] border px-3 py-2 text-left motion-safe:transition-colors ${pilih ? 'border-brass bg-brass text-ink' : 'border-line bg-ink hover:border-line-2'}`}>
                        <span className={`block text-xs ${pilih ? 'font-bold' : 'text-dim'}`}>{h.nama}</span>
                        <span className="block font-bold">{h.tanggal}</span>
                        {jumlah[h.date] > 0 && <span className={`mt-1 block text-xs tabular-nums ${pilih ? '' : 'text-brass'}`}>{jumlah[h.date]} booking</span>}
                    </button>
                );
            })}
        </div>
    );
}

// Chip filter. pilihan: [[nilai, label, jumlah?]]
export function Chip({ pilihan, nilai, onPilih, label }) {
    return (
        <div role="group" aria-label={label} className="flex flex-wrap gap-2">
            {pilihan.map(([v, t, n, isi]) => (
                <button key={String(v)} type="button" aria-pressed={nilai === v} onClick={() => onPilih(v)} className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm motion-safe:transition-colors ${nilai === v ? 'border-cream bg-cream font-bold text-ink' : 'border-line text-mute hover:border-line-2 hover:text-cream'}`}>
                    {isi}{t}{n !== undefined && <span className={`tabular-nums ${nilai === v ? 'text-ink/60' : 'text-dim'}`}>{n}</span>}
                </button>
            ))}
        </div>
    );
}

function Kosong({ teks }) {
    return (
        <div className="mt-6 flex flex-col items-center rounded-[12px] border border-dashed border-line px-6 py-12 text-center">
            <Ikon d="M5 5h14v15H5zM5 10h14M9 3v4M15 3v4" className="h-8 w-8 text-dim" />
            <p className="mt-3 font-bold">{teks}</p>
            <p className="mt-1 text-sm text-dim">Booking baru dari situs akan muncul di sini.</p>
        </div>
    );
}

// Kartu booking satu hari. saring: fungsi tambahan dari filter.
export function DaftarBooking({ data, date, capsterId, admin = false, saring = () => true, tampilTanggal = false }) {
    const [konfirmasi, setKonfirmasi] = useState(null);
    const kini = useKini();
    const daftar = data.bookings
        .filter((b) => (date === undefined || b.date === date) && (capsterId === undefined || b.capster_id === capsterId) && saring(b))
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    if (!daftar.length) return <Kosong teks="Belum ada booking yang cocok." />;
    const aktif = (b) => ['pending', 'paid'].includes(b.status);
    // Booking berikutnya hari ini diberi penanda.
    const berikut = kini && daftar.find((b) => b.date === kini.date && b.time >= kini.time.slice(0, 2) + ':00' && aktif(b) && !data.selesai.includes(b.booking_code));
    return (
        <ul className="mt-5 grid gap-3 xl:grid-cols-2">
            {daftar.map((b, i) => {
                const selesai = data.selesai.includes(b.booking_code);
                const nada = NADA[nadaUntuk(b, data)];
                const layanan = data.services.find((s) => s.id === b.service_id);
                const capster = data.capsters.find((c) => c.id === b.capster_id);
                const ini = berikut?.booking_code === b.booking_code;
                return (
                    <li key={b.booking_code} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }} className={`masuk-panel group relative overflow-hidden rounded-[12px] border bg-ink p-4 pl-5 motion-safe:transition-[transform,border-color] motion-safe:duration-300 hover:-translate-y-0.5 ${ini ? 'border-brass/60' : 'border-line hover:border-line-2'} ${!aktif(b) && !selesai ? 'opacity-60' : ''}`}>
                        <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${nada.garis}`} />
                        <div className="flex gap-4">
                            <div className="w-16 shrink-0">
                                <p className={`judul text-3xl tabular-nums ${selesai ? 'text-dim line-through decoration-1' : 'text-cream'}`}>{b.time}</p>
                                <p className="mt-1 text-xs text-dim">{durasi(layanan?.duration_minutes)}</p>
                                {tampilTanggal && <p className="mt-1 text-xs text-mute">{tanggalLengkap(b.date).split(',')[0]}</p>}
                            </div>
                            <div className="min-w-0 grow">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="break-words text-lg font-bold">{b.customer_name}</p>
                                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${nada.latar} ${nada.teks}`}><span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${nada.garis}`} />{nada.label}</span>
                                    {ini && <span className="rounded-full bg-brass px-2.5 py-0.5 text-xs font-bold text-ink">Berikutnya</span>}
                                </div>
                                <p className="mt-1 text-sm text-mute">{layanan?.name ?? '-'} <span className="text-dim">·</span> <span className="font-bold text-cream">{rupiah(layanan?.price)}</span></p>
                                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                                    {admin && <span className="inline-flex items-center gap-2"><Avatar capster={capster} ukuran="h-6 w-6" />{capster?.name ?? '-'}</span>}
                                    <span className="font-mono text-xs text-dim">{b.booking_code}</span>
                                </div>
                            </div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
                            {(b.status === 'paid' || (b.walkin && b.status === 'pending')) && <button type="button" onClick={() => alihkanSelesai(b.booking_code)} className={selesai ? 'd-btn d-btn-sm d-btn-ghost' : 'd-btn d-btn-sm d-btn-primary'}>{selesai ? 'Batal selesai' : 'Tandai selesai'}<span className="sr-only"> {b.customer_name}</span></button>}
                            {admin && aktif(b) && b.customer_phone && <a href={`https://wa.me/${b.customer_phone}?text=${encodeURIComponent(`Halo ${b.customer_name}, ini Cuz Barbershop. Kami ingatkan bookingmu ${tanggalLengkap(b.date)} jam ${b.time}. Kode: ${b.booking_code}`)}`} target="_blank" rel="noopener noreferrer" className="d-btn d-btn-sm d-btn-outline">Ingatkan di WA<span className="sr-only"> {b.customer_name}, buka tab baru</span></a>}
                            {admin && b.status === 'pending' && (konfirmasi === b.booking_code
                                ? <button type="button" onClick={() => { batalkan(b.booking_code); setKonfirmasi(null); }} className="d-btn d-btn-sm d-btn-error">Yakin batalkan?</button>
                                : <button type="button" onClick={() => setKonfirmasi(b.booking_code)} className="d-btn d-btn-sm d-btn-ghost text-mute">Batalkan</button>)}
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}

// Papan jadwal satu hari: baris jam, kolom capster. Sel kosong bisa ditutup atau dibuka.
export function PapanJadwal({ data, date }) {
    const kini = useKini();
    const hariIni = kini?.date === date;
    const jamKini = kini?.time.slice(0, 2) + ':00';
    return (
        <div className="mt-5 overflow-x-auto">
            <div className="grid min-w-[38rem] gap-2" style={{ gridTemplateColumns: `4.5rem repeat(${data.capsters.length}, minmax(0, 1fr))` }}>
                <span />
                {data.capsters.map((c) => {
                    const libur = data.libur.some((l) => l.capster_id === c.id && l.date === date);
                    const n = data.bookings.filter((b) => b.capster_id === c.id && b.date === date && ['pending', 'paid'].includes(b.status)).length;
                    return (
                        <div key={c.id} className="flex items-center gap-3 rounded-[10px] border border-line bg-ink p-3">
                            <Avatar capster={c} ukuran="h-10 w-10" />
                            <span className="min-w-0 grow"><span className="block truncate font-bold">{c.name}</span><span className="block text-xs text-dim">{libur ? 'Libur' : `${n} booking`}</span></span>
                            <label className="inline-flex cursor-pointer items-center" title="Libur hari ini"><span className="sr-only">{c.name} libur di hari ini</span><input type="checkbox" className="d-toggle d-toggle-sm" checked={!libur} onChange={() => alihkanLibur(c.id, date)} /></label>
                        </div>
                    );
                })}
                {slots.map(({ time }) => {
                    const lewat = hariIni && time < jamKini;
                    const sekarang = hariIni && time === jamKini;
                    return [
                        <div key={time} className={`flex items-start justify-end pr-2 pt-3 text-sm tabular-nums ${sekarang ? 'font-bold text-brass' : lewat ? 'text-dim' : 'text-mute'}`}>{sekarang && <span aria-hidden="true" className="mr-1.5 mt-1.5 h-2 w-2 animate-pulse rounded-full bg-brass" />}{time}</div>,
                        ...data.capsters.map((c) => {
                            const milik = (x) => x.date === date && x.capster_id === c.id;
                            const b = data.bookings.find((x) => milik(x) && x.time === time && ['pending', 'paid'].includes(x.status));
                            const libur = data.libur.some(milik);
                            const tutup = data.tutup.some((t) => milik(t) && t.time === time);
                            const kelasDasar = `min-h-[4.25rem] rounded-[10px] p-3 text-left text-sm ${sekarang ? 'ring-1 ring-brass/50' : ''}`;
                            if (b) {
                                const nada = NADA[nadaUntuk(b, data)];
                                const layanan = data.services.find((s) => s.id === b.service_id);
                                return (
                                    <div key={c.id + time} className={`${kelasDasar} relative overflow-hidden ${nada.latar} ${lewat ? 'opacity-60' : ''}`}>
                                        <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${nada.garis}`} />
                                        <p className="truncate font-bold">{b.customer_name}</p>
                                        <p className={`truncate text-xs ${nada.teks}`}>{layanan?.name} · {nada.label}</p>
                                    </div>
                                );
                            }
                            const bisa = !libur && !lewat;
                            return (
                                <button key={c.id + time} type="button" disabled={!bisa} aria-pressed={tutup} onClick={() => alihkanTutup(c.id, date, time)} aria-label={`${c.name} jam ${time}: ${libur ? 'libur' : tutup ? 'ditutup, tekan untuk membuka' : lewat ? 'sudah lewat' : 'kosong, tekan untuk menutup'}`} className={`${kelasDasar} group border motion-safe:transition-colors ${libur ? 'border-transparent bg-[repeating-linear-gradient(135deg,#1B1917_0_8px,#211E1B_8px_16px)] text-dim' : tutup ? 'border-line-2 bg-line text-mute' : lewat ? 'border-transparent text-dim' : 'border-dashed border-line text-dim hover:border-brass hover:text-brass'}`}>
                                    {libur ? 'Libur' : tutup ? <><span className="block font-bold">Ditutup</span><span className="text-xs opacity-0 group-hover:opacity-100">Buka lagi</span></> : lewat ? '' : <><span className="block">Kosong</span><span className="text-xs opacity-0 group-hover:opacity-100">Tutup jam ini</span></>}
                                </button>
                            );
                        }),
                    ];
                })}
            </div>
        </div>
    );
}

// Aktivitas terbaru dari booking yang masuk.
export function Aktivitas({ data, batas = 6 }) {
    const [kini, setKini] = useState(0);
    useEffect(() => setKini(Date.now()), [data]);
    const lalu = (t) => {
        if (!t || !kini) return 'baru saja';
        const m = Math.max(1, Math.round((kini - t) / 60_000));
        return m < 60 ? `${m} menit lalu` : m < 1440 ? `${Math.round(m / 60)} jam lalu` : `${Math.round(m / 1440)} hari lalu`;
    };
    const daftar = [...data.bookings].sort((a, b) => (b.dibuat ?? Infinity) - (a.dibuat ?? Infinity)).slice(0, batas);
    if (!daftar.length) return <p className="mt-4 text-sm text-dim">Belum ada aktivitas.</p>;
    return (
        <ol className="relative mt-5 grid gap-5 before:absolute before:inset-y-1 before:left-[13px] before:w-px before:bg-line">
            {daftar.map((b) => {
                const nada = NADA[nadaUntuk(b, data)];
                const c = data.capsters.find((x) => x.id === b.capster_id);
                const s = data.services.find((x) => x.id === b.service_id);
                return (
                    <li key={b.booking_code} className="relative flex gap-3">
                        <span aria-hidden="true" className={`relative z-10 mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-4 border-ink-2 ${nada.garis}`} />
                        <div className="min-w-0 text-sm">
                            <p><span className="font-bold">{b.customer_name}</span> <span className="text-mute">{b.walkin ? 'datang langsung untuk' : 'booking'}</span> {s?.name} <span className="text-mute">bersama</span> {c?.name}</p>
                            <p className="mt-0.5 text-xs text-dim">{tanggalLengkap(b.date).split(',')[0]}, {b.time} · {lalu(b.dibuat)}</p>
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}

// Nama lama, dipertahankan supaya halaman lain yang masih memakainya tetap jalan.
export const WARNA = { paid: 'd-badge-success', pending: 'd-badge-accent', expired: 'd-badge-neutral', cancelled: 'd-badge-error' };
export function AturJam({ data, date, capsterId }) {
    return <PapanJadwal data={{ ...data, capsters: data.capsters.filter((c) => c.id === capsterId) }} date={date} />;
}
