'use client';

import { useEffect, useState } from 'react';
import slots from '@/data/mock/slots.json';
import { getSlots } from '@/lib/api';
import { Angka } from '../Penghitung';
import { durasi, nomorWA, rupiah, sekarangWIB } from '@/lib/format';
import { hapusDemo } from '@/lib/mock/simpanan';
import { hapusItem, simpanItem, tambahLangsung } from '@/lib/staf';
import { Aktivitas, Avatar, Chip, DaftarBooking, GrafikBooking, Kartu, Kerangka, Kolom, ModalForm, NADA, PapanJadwal, PilihHari, nadaUntuk, useHari, useStaf } from './dasar';

const JENIS = { services: 'layanan', capsters: 'capster' };
const JUDUL = { ringkasan: ['Ringkasan', 'Keadaan kursi dan kas hari ini.'], booking: ['Booking', 'Semua booking, bisa disaring per capster dan status.'], jadwal: ['Jadwal', 'Papan kursi per jam. Tekan jam kosong untuk menutupnya.'], riwayat: ['Riwayat', 'Catatan booking ringkas, dari yang terbaru.'], services: ['Layanan', 'Nama, durasi, dan harga.'], capsters: ['Capster', 'Nama, keahlian, dan foto.'], data: ['Data', 'Data contoh yang tersimpan di browser ini.'] };

function FormItem({ jenis, item, onTutup }) {
    function simpan(f) {
        const baru = { ...item, name: f.get('name').trim() };
        if (!baru.name) return 'Nama wajib diisi.';
        if (jenis === 'services') {
            Object.assign(baru, { description: f.get('description').trim(), duration_minutes: Number(f.get('duration_minutes')), price: Number(f.get('price')) });
            if (!Number.isInteger(baru.duration_minutes) || baru.duration_minutes < 1) return 'Durasi harus angka bulat, minimal 1 menit.';
            if (!Number.isInteger(baru.price) || baru.price < 1) return 'Harga harus angka bulat, lebih dari 0.';
        } else {
            Object.assign(baru, { specialty: f.get('specialty').trim(), photo_url: f.get('photo_url').trim() });
            if (baru.photo_url && !/^(\/(?!\/)|https?:\/\/)/.test(baru.photo_url)) return 'Alamat foto harus diawali / atau https://.';
        }
        simpanItem(jenis, baru);
    }
    return (
        <ModalForm judul={`${item.id ? 'Ubah' : 'Tambah'} ${JENIS[jenis]}`} onTutup={onTutup} onSimpan={simpan}>
            <Kolom nama="name" label="Nama" defaultValue={item.name} maxLength={80} autoFocus />
            {jenis === 'services' ? (
                <>
                    <Kolom nama="description" label="Deskripsi" defaultValue={item.description} rows={3} maxLength={200} />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Kolom nama="duration_minutes" label="Durasi (menit)" type="number" min="1" inputMode="numeric" defaultValue={item.duration_minutes} />
                        <Kolom nama="price" label="Harga (rupiah)" type="number" min="1" inputMode="numeric" defaultValue={item.price} bantuan="Tanpa titik, contoh 35000" />
                    </div>
                </>
            ) : (
                <>
                    <Kolom nama="specialty" label="Keahlian" defaultValue={item.specialty} maxLength={80} />
                    <Kolom nama="photo_url" label="Alamat foto" defaultValue={item.photo_url} bantuan="Contoh /images/capster/pita.webp" />
                </>
            )}
        </ModalForm>
    );
}

// Pelanggan yang datang tanpa booking online.
function FormLangsung({ data, hari, date, onTutup }) {
    const [pilih, setPilih] = useState({ date, capster: String(data.capsters[0]?.id ?? '') });
    const [jam, setJam] = useState(null);
    const muat = (p) => {
        setPilih(p);
        setJam(null);
        const c = data.capsters.find((x) => String(x.id) === p.capster);
        if (!c) return;
        getSlots({ date: p.date, capster_id: c.id, service_id: data.services[0]?.id }).then((s) => {
            const kini = sekarangWIB();
            setJam(s.filter((x) => x.available && (p.date > kini.date || x.time > kini.time)).map((x) => [x.time, x.time]));
        });
    };
    const [awal, setAwal] = useState(true);
    if (awal) { setAwal(false); queueMicrotask(() => muat(pilih)); }
    function simpan(f) {
        const nama = f.get('customer_name').trim();
        const hp = f.get('customer_phone').trim();
        if (!nama) return 'Nama wajib diisi.';
        if (hp && !nomorWA(hp)) return 'Nomor WA belum benar.';
        if (!f.get('time')) return 'Tidak ada jam kosong. Pilih hari atau capster lain.';
        const ok = tambahLangsung({
            customer_name: nama, customer_phone: hp ? nomorWA(hp) : '', date: pilih.date, time: f.get('time'), dibuat: Date.now(),
            capster_id: data.capsters.find((c) => String(c.id) === pilih.capster).id,
            service_id: data.services.find((s) => String(s.id) === f.get('service_id')).id,
        });
        if (!ok) { muat(pilih); return 'Jam itu baru saja terisi. Pilih jam lain.'; }
    }
    return (
        <ModalForm judul="Pelanggan langsung" aksi="Tambah" onTutup={onTutup} onSimpan={simpan}>
            <Kolom nama="customer_name" label="Nama" maxLength={100} autoFocus />
            <Kolom nama="customer_phone" label="No WhatsApp (boleh kosong)" type="tel" maxLength={20} />
            <Kolom nama="service_id" label="Layanan" pilihan={data.services.map((s) => [s.id, `${s.name} · ${rupiah(s.price)}`])} />
            <div className="grid gap-4 sm:grid-cols-2">
                <Kolom nama="capster_id" label="Capster" value={pilih.capster} onChange={(e) => muat({ ...pilih, capster: e.target.value })} pilihan={data.capsters.map((c) => [c.id, c.name])} />
                <Kolom nama="date" label="Hari" value={pilih.date} onChange={(e) => muat({ ...pilih, date: e.target.value })} pilihan={hari.map((h) => [h.date, h.lengkap])} />
            </div>
            <Kolom nama="time" label="Jam" pilihan={jam?.length ? jam : [['', jam ? 'Tidak ada jam kosong' : 'Memuat…']]} />
        </ModalForm>
    );
}

function Kelola({ data, jenis }) {
    const [edit, setEdit] = useState(null);
    const [hapus, setHapus] = useState(null);
    const layanan = jenis === 'services';
    const jumlah = (x) => data.bookings.filter((b) => b[layanan ? 'service_id' : 'capster_id'] === x.id && ['pending', 'paid'].includes(b.status)).length;
    return (
        <>
            <button type="button" onClick={() => setEdit({})} className="d-btn d-btn-primary">Tambah {JENIS[jenis]}</button>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data[jenis].map((x, i) => (
                    <li key={x.id} style={{ animationDelay: `${i * 60}ms` }} className="masuk-panel kartu-staf group flex flex-col rounded-[14px] border border-line bg-ink-2 p-5 motion-safe:transition-[transform,border-color] motion-safe:duration-300 hover:-translate-y-1 hover:border-line-2">
                        <div className="flex items-start gap-4">
                            {layanan
                                ? <span className="judul inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] bg-brass/12 text-2xl text-brass">{String(i + 1).padStart(2, '0')}</span>
                                : <Avatar capster={x} ukuran="h-14 w-14" />}
                            <div className="min-w-0">
                                <p className="text-lg font-bold">{x.name}</p>
                                <p className="mt-0.5 text-sm text-mute">{layanan ? x.description : x.specialty}</p>
                            </div>
                        </div>
                        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
                            {layanan ? <><div><dt className="text-dim">Harga</dt><dd className="mt-0.5 font-bold text-brass">{rupiah(x.price)}</dd></div><div><dt className="text-dim">Durasi</dt><dd className="mt-0.5 font-bold">{durasi(x.duration_minutes)}</dd></div></>
                                : <><div><dt className="text-dim">Booking aktif</dt><dd className="mt-0.5 font-bold text-brass">{jumlah(x)}</dd></div><div><dt className="text-dim">Kursi</dt><dd className="mt-0.5 font-bold">{x.id}</dd></div></>}
                        </dl>
                        <div className="mt-auto flex gap-2 pt-4"><button type="button" className="d-btn d-btn-sm" onClick={() => setEdit(x)}>Ubah<span className="sr-only"> {x.name}</span></button><button type="button" className="d-btn d-btn-sm d-btn-ghost text-mute" onClick={() => setHapus(x)}>Hapus<span className="sr-only"> {x.name}</span></button></div>
                    </li>
                ))}
            </ul>
            {edit && <FormItem jenis={jenis} item={edit} onTutup={() => setEdit(null)} />}
            {hapus && <ModalForm judul={`Hapus ${hapus.name}?`} aksi="Hapus" onTutup={() => setHapus(null)} onSimpan={() => (hapusItem(jenis, hapus.id) ? undefined : 'Masih ada booking aktif, jadi belum bisa dihapus.')}><p>Data yang dihapus tidak bisa dikembalikan.</p></ModalForm>}
        </>
    );
}


// Riwayat ringkas: booking urut dari yang terakhir masuk, dikelompokkan per hari masuknya.
function Riwayat({ data }) {
    const [nada, setNada] = useState('semua');
    const urut = [...data.bookings].sort((a, b) => (b.dibuat ?? 0) - (a.dibuat ?? 0)).filter((b) => nada === 'semua' || nadaUntuk(b, data) === nada);
    const hariMasuk = (b) => { const d = new Date(b.dibuat ?? Date.now()); const sel = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return sel === 0 ? 'Hari ini' : sel === 1 ? 'Kemarin' : d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }); };
    const jamMasuk = (b) => new Date(b.dibuat ?? Date.now()).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':');
    const grup = urut.reduce((g, b) => ((g[hariMasuk(b)] ??= []).push(b), g), {});
    const pilihan = [['semua', 'Semua'], ...['paid', 'pending', 'selesai', 'walkin'].map((k) => [k, NADA[k].label])];
    return (
        <Kartu judul="Riwayat booking" ket={`${urut.length} catatan`}>
            <div className="mt-4"><Chip label="Saring status" pilihan={pilihan} nilai={nada} onPilih={setNada} /></div>
            <div className="mt-4 grid gap-6">
                {Object.entries(grup).map(([tgl, isi]) => (
                    <section key={tgl}>
                        <h3 className="sticky top-16 z-10 bg-ink-2/95 py-1 text-xs font-bold uppercase tracking-label text-dim">{tgl} · {isi.length}</h3>
                        <ul className="mt-2 divide-y divide-line">
                            {isi.map((b) => {
                                const n = NADA[nadaUntuk(b, data)];
                                const s = data.services.find((x) => x.id === b.service_id);
                                const c = data.capsters.find((x) => x.id === b.capster_id);
                                return (
                                    <li key={b.booking_code} className="flex items-center gap-3 py-2.5 text-sm">
                                        <span className="w-12 shrink-0 tabular-nums text-mute">{jamMasuk(b)}</span>
                                        <span className="min-w-0 grow"><span className="block truncate font-bold">{b.customer_name}</span><span className="block truncate text-xs text-dim">{s?.name} · {c?.name} · {new Date(`${b.date}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })} {b.time}</span></span>
                                        <span className="hidden shrink-0 tabular-nums text-mute sm:block">{rupiah(s?.price ?? 0)}</span>
                                        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${n.latar} ${n.teks}`}>{n.label}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))}
                {!urut.length && <p className="text-sm text-dim">Belum ada catatan.</p>}
            </div>
        </Kartu>
    );
}

const IKON = { ringkasan: 'M4 13h7V4H4zM13 20h7v-9h-7zM4 20h7v-4H4zM13 8h7V4h-7z', booking: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4', jadwal: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v4l3 2', riwayat: 'M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4M12 8v4l3 2', services: 'M6 4v16M6 8h12M6 14h9', capsters: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 20c1-4 4-6 8-6s7 2 8 6', data: 'M5 6h14v5H5zM5 13h14v5H5z' };
const aktifkah = (b) => ['pending', 'paid'].includes(b.status);

function KartuAngka({ label, nilai, uang, ikon, ket, i, sorot }) {
    return (
        <div style={{ animationDelay: `${i * 70}ms` }} className={`masuk-panel group relative overflow-hidden rounded-[14px] border p-5 ${sorot ? 'border-brass/40 bg-[linear-gradient(140deg,rgb(227_179_107/0.18),rgb(227_179_107/0.04)_60%)]' : 'border-line bg-ink-2'}`}>
            <dt className="flex items-center justify-between gap-2 text-sm text-mute">{label}<span className={`inline-flex h-9 w-9 items-center justify-center rounded-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-rotate-12 ${sorot ? 'bg-brass text-ink' : 'bg-line text-brass'}`}><svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ikon} /></svg></span></dt>
            <dd className="judul mt-4 text-5xl tabular-nums">{uang && <span className="mr-1 text-2xl text-mute">Rp</span>}<Angka key={nilai} nilai={uang ? Math.round(nilai / 1000) : nilai} />{uang && <span className="text-2xl text-mute">rb</span>}</dd>
            <p className="mt-2 text-xs text-dim">{ket}</p>
        </div>
    );
}

export default function PanelAdmin() {
    useEffect(() => {
        const f = (e) => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { e.preventDefault(); document.getElementById('cari-booking')?.focus(); } };
        window.addEventListener('keydown', f);
        return () => window.removeEventListener('keydown', f);
    }, []);
    const data = useStaf();
    const hari = useHari();
    const [aktif, setAktif] = useState('ringkasan');
    const [pilihHari, setDate] = useState(null);
    const [fCapster, setFCapster] = useState('semua');
    const [fStatus, setFStatus] = useState('semua');
    const [langsung, setLangsung] = useState(false);
    const [reset, setReset] = useState(false);
    const [kata, setKata] = useState('');
    const hariIni = hari[0]?.date;
    const date = aktif === 'ringkasan' ? hariIni : pilihHari ?? hariIni;
    const milikHariIni = data?.bookings.filter((b) => b.date === hariIni) ?? [];
    const milik = data?.bookings.filter((b) => b.date === date) ?? [];
    const menunggu = data?.bookings.filter((b) => b.date === hariIni && b.status === 'pending' && !b.walkin).length;
    const item = (id) => [id, JUDUL[id][0], IKON[id], id === 'booking' ? menunggu : 0];
    const cariKata = kata.trim().toLowerCase();
    const hasil = cariKata && data ? data.bookings.filter((b) => `${b.customer_name} ${b.booking_code} ${b.customer_phone}`.toLowerCase().includes(cariKata)) : null;
    const harga = (b) => data.services.find((s) => s.id === b.service_id)?.price ?? 0;
    const jumlahHari = data ? Object.fromEntries(hari.map((h) => [h.date, data.bookings.filter((b) => b.date === h.date && aktifkah(b)).length])) : {};
    const saring = (b) => (fCapster === 'semua' || b.capster_id === fCapster) && (fStatus === 'semua' || nadaUntuk(b, data) === fStatus);

    return (
        <Kerangka
            peran="admin" judul={hasil ? 'Pencarian' : JUDUL[aktif][0]} ket={hasil ? `${hasil.length} booking cocok dengan "${kata.trim()}".` : JUDUL[aktif][1]} aktif={hasil ? null : aktif}
            onPilih={(id) => { setKata(''); setAktif(id); }}
            grup={[['Utama', ['ringkasan', 'booking', 'jadwal', 'riwayat'].map(item)], ['Data', ['services', 'capsters'].map(item)], ['Sistem', [item('data')]]]}
            cari={<label className="relative w-full max-w-sm"><span className="sr-only">Cari booking</span><svg className="pointer-events-none absolute left-4 top-1/2 z-10 h-[18px] w-[18px] -translate-y-1/2 text-mute" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4" /></svg><input id="cari-booking" type="search" value={kata} onChange={(e) => setKata(e.target.value)} placeholder="Cari nama, kode, atau WA" className="d-input h-11 w-full rounded-full !pl-11 pr-12 focus:border-brass" /><kbd aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-[5px] sm:block border border-line-2 px-1.5 text-xs text-dim">/</kbd></label>}
            aksi={!hasil && ['ringkasan', 'booking', 'jadwal'].includes(aktif) && data && <button type="button" className="d-btn d-btn-primary rounded-full" onClick={() => setLangsung(true)}><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Pelanggan langsung</button>}
        >
            {!data || !date ? <p role="status">Memuat…</p> : hasil ? (
                <Kartu judul="Hasil">{hasil.length ? <DaftarBooking data={{ ...data, bookings: hasil }} admin tampilTanggal /> : <p className="mt-4 text-dim">Tidak ada yang cocok.</p>}</Kartu>
            ) : aktif === 'ringkasan' ? (
                <div className="grid gap-5">
                    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                        <KartuAngka i={0} sorot label="Pendapatan hari ini" uang nilai={milikHariIni.filter((b) => b.status === 'paid').reduce((n, b) => n + harga(b), 0)} ikon="M4 7h16v10H4zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" ket="Dari booking yang sudah lunas" />
                        <KartuAngka i={1} label="Booking hari ini" nilai={milikHariIni.filter(aktifkah).length} ikon={IKON.booking} ket={`Dari ${slots.length * data.capsters.length} kursi per jam`} />
                        <KartuAngka i={2} label="Menunggu bayar" nilai={menunggu} ikon={IKON.jadwal} ket="Ingatkan lewat WA" />
                        <KartuAngka i={3} label="Selesai dipotong" nilai={milikHariIni.filter((b) => data.selesai.includes(b.booking_code)).length} ikon="M4 12l6 6L20 6" ket="Ditandai oleh kasir" />
                    </dl>
                    <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                        <Kartu judul="Booking 7 hari ke depan" ket="Tekan batang untuk membuka harinya."><GrafikBooking onPilih={(t) => { setDate(t); setAktif('booking'); }} data={hari.map((h) => ({ ...h, n: jumlahHari[h.date] }))} /></Kartu>
                        <Kartu judul="Kursi capster hari ini">
                            <ul className="mt-4 grid gap-2">{data.capsters.map((c) => {
                                const n = milikHariIni.filter((b) => b.capster_id === c.id && aktifkah(b)).length;
                                const p = Math.round((n / slots.length) * 100);
                                const off = data.libur.some((l) => l.capster_id === c.id && l.date === hariIni);
                                return (
                                    <li key={c.id}><button type="button" onClick={() => { setDate(hariIni); setAktif('jadwal'); }} className="flex w-full items-center gap-4 rounded-[10px] p-2 text-left motion-safe:transition-colors hover:bg-line/50">
                                        <span className="relative inline-flex h-14 w-14 shrink-0 items-center justify-center"><svg className="absolute inset-0 -rotate-90" viewBox="0 0 56 56" fill="none" strokeWidth="4" strokeLinecap="round" aria-hidden="true"><circle cx="28" cy="28" r="26" stroke="#2A2724" /><circle cx="28" cy="28" r="26" stroke="#E3B36B" pathLength="100" strokeDasharray={`${off ? 0 : p} 100`} className="motion-safe:transition-[stroke-dasharray] motion-safe:duration-700" /></svg><Avatar capster={c} ukuran="h-10 w-10" /></span>
                                        <span className="min-w-0 grow"><span className="block font-bold">{c.name}</span><span className="text-sm text-dim">{off ? 'Libur hari ini' : `${n} dari ${slots.length} jam terisi`}</span></span>
                                        <span className="judul text-2xl tabular-nums text-brass">{off ? '-' : `${p}%`}</span>
                                    </button></li>
                                );
                            })}</ul>
                        </Kartu>
                    </div>
                    <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                        <Kartu judul="Antrean hari ini" ket={`${milikHariIni.filter(aktifkah).length} booking`} aksi={<button type="button" className="d-btn d-btn-sm d-btn-ghost text-brass" onClick={() => { setDate(hariIni); setAktif('booking'); }}>Lihat semua</button>}>
                            <DaftarBooking data={data} date={hariIni} admin saring={(b) => aktifkah(b) && !data.selesai.includes(b.booking_code)} />
                        </Kartu>
                        <Kartu judul="Aktivitas terbaru"><Aktivitas data={data} batas={7} /></Kartu>
                    </div>
                </div>
            ) : aktif === 'booking' ? (
                <Kartu>
                    <PilihHari hari={hari} date={date} onPilih={setDate} jumlah={jumlahHari} />
                    <div className="mt-5 flex flex-col gap-3 border-t border-line pt-5">
                        <Chip label="Capster" nilai={fCapster} onPilih={setFCapster} pilihan={[['semua', 'Semua capster', milik.length], ...data.capsters.map((c) => [c.id, c.name, milik.filter((b) => b.capster_id === c.id).length, <Avatar key="a" capster={c} ukuran="h-5 w-5" />])]} />
                        <Chip label="Status" nilai={fStatus} onPilih={setFStatus} pilihan={[['semua', 'Semua status'], ...['paid', 'pending', 'walkin', 'selesai', 'cancelled'].map((k) => [k, NADA[k].label, milik.filter((b) => (fCapster === 'semua' || b.capster_id === fCapster) && nadaUntuk(b, data) === k).length, <span key="t" aria-hidden="true" className={`h-2 w-2 rounded-full ${NADA[k].garis}`} />])]} />
                    </div>
                    <DaftarBooking data={data} date={date} admin saring={saring} />
                </Kartu>
            ) : aktif === 'jadwal' ? (
                <Kartu>
                    <PilihHari hari={hari} date={date} onPilih={setDate} jumlah={jumlahHari} />
                    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-5 text-xs text-mute">
                        {['paid', 'pending', 'walkin', 'selesai'].map((k) => <span key={k} className="inline-flex items-center gap-2"><span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${NADA[k].garis}`} />{NADA[k].label}</span>)}
                        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-line-2" />Ditutup</span>
                        <span className="ml-auto">Sakelar di samping nama capster untuk libur.</span>
                    </div>
                    <PapanJadwal data={data} date={date} />
                </Kartu>
            ) : aktif === 'riwayat' ? (
                <Riwayat data={data} />
            ) : aktif === 'data' ? (
                <Kartu judul="Reset data" ket="Mengembalikan data contoh dan menghapus perubahan di browser ini."><div className="mt-4"><button type="button" className="d-btn d-btn-outline" onClick={() => setReset(true)}>Reset data</button></div></Kartu>
            ) : <Kelola key={aktif} data={data} jenis={aktif} />}
            {langsung && data && <FormLangsung data={data} hari={hari} date={date} onTutup={() => setLangsung(false)} />}
            {reset && <ModalForm judul="Reset data?" aksi="Reset" onTutup={() => setReset(false)} onSimpan={() => hapusDemo()}><p>Data contoh dikembalikan, perubahan di browser ini dihapus.</p></ModalForm>}
        </Kerangka>
    );
}
