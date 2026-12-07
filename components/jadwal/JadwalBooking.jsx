'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBooking, getCapsters, getServices, getSlots, MIDTRANS_ASLI, PAKAI_MOCK } from '@/lib/api';
import { buatKunci, simpanBayar } from '@/lib/booking';
import { daftarHari, durasi, nomorWA, rupiah, sekarangWIB } from '@/lib/format';
import Harga from './Harga';
import PilihJam from './PilihJam';

const JUMLAH_HARI = 7;
const inputGaya = 'mt-2 block min-h-12 w-full scroll-mb-40 scroll-mt-24 rounded border border-line-2 bg-ink px-3 text-base text-cream placeholder:text-dim motion-safe:transition-colors focus:border-brass';

export default function JadwalBooking({ permintaan, onSelesai }) {
    const router = useRouter();
    const [awal, setAwal] = useState(null); // { services, capsters, hari }
    const [serviceId, setServiceId] = useState(null);
    const [date, setDate] = useState(null);
    const [slots, setSlots] = useState(null); // { [capster_id]: [{time, available}] }
    const [gagalMuat, setGagalMuat] = useState(false);
    const [muatUlang, setMuatUlang] = useState(0);
    const [pilihan, setPilihan] = useState(null); // { capster_id, time }
    const [capsterHp, setCapsterHp] = useState(null);
    const [nama, setNama] = useState('');
    const [telepon, setTelepon] = useState('');
    const [salah, setSalah] = useState({});
    const [error, setError] = useState('');
    const [sibuk, setSibuk] = useState(false);
    const sedangKirim = useRef(false);
    const kunciKirim = useRef({ isi: '', kunci: '' });
    const areaJam = useRef(null);
    const [gaya, setGaya] = useState(null); // { hairstyle_id, name } dari Cek Gaya
    const titipan = useRef(permintaan); // permintaan terbaru, dibaca saat slot selesai dimuat
    titipan.current = permintaan;
    const jamTitipan = useRef(null); // nomor permintaan yang jamnya sudah dipilihkan

    useEffect(() => {
        if (awal) return;
        let batal = false;
        Promise.all([getServices(), getCapsters()]).then(([services, capsters]) => {
            if (batal) return;
            const hari = daftarHari(JUMLAH_HARI);
            setAwal({ services, capsters, hari });
            const ada = (daftar, id) => daftar.some((x) => x.id === id);
            setServiceId((lama) => [permintaan.service_id, lama].find((id) => ada(services, id)) ?? services[0]?.id ?? null);
            setCapsterHp((lama) => [permintaan.capster_id, lama].find((id) => ada(capsters, id)) ?? capsters[0]?.id ?? null);
            setDate((lama) => [permintaan.date, lama].find((d) => hari.some((h) => h.date === d)) ?? hari[0].date);
        }).catch(() => !batal && setGagalMuat(true));
        return () => { batal = true; };
    }, [awal, muatUlang, permintaan]);

    useEffect(() => {
        if (!awal || !date || serviceId === null) return;
        let batal = false;
        setSlots(null);
        setGagalMuat(false);
        Promise.all(awal.capsters.map((c) => getSlots({ date, capster_id: c.id, service_id: serviceId })))
            .then((hasil) => {
                if (batal) return;
                const baru = Object.fromEntries(awal.capsters.map((c, i) => [c.id, hasil[i]]));
                setSlots(baru);
                const kosong = (x) => x && baru[x.capster_id]?.some((s) => s.time === x.time && s.available);
                // Jam titipan (misalnya dari asisten chat) dipilihkan sekali, kalau masih kosong.
                const p0 = titipan.current;
                if (p0.time && p0.capster_id && p0.date === date && jamTitipan.current !== p0.nomor) {
                    jamTitipan.current = p0.nomor;
                    const t = { capster_id: p0.capster_id, time: p0.time };
                    if (kosong(t)) { setPilihan(t); setCapsterHp(t.capster_id); return; }
                }
                // Lepas pilihan yang ternyata sudah tidak kosong.
                setPilihan((p) => (kosong(p) ? p : null));
            })
            .catch(() => !batal && setGagalMuat(true));
        return () => { batal = true; };
    }, [awal, date, serviceId, muatUlang]);

    const segarkan = useCallback(() => {
        setGagalMuat(false);
        setMuatUlang((n) => n + 1);
    }, []);

    // Jam yang sudah lewat hari ini tidak ditampilkan.
    const jam = useMemo(() => {
        if (!slots) return [];
        const kini = sekarangWIB();
        const semua = new Set(Object.values(slots).flat().map((s) => s.time));
        return [...semua].filter((t) => date > kini.date || (date === kini.date && t > kini.time)).sort();
    }, [slots, date]);

    const service = awal?.services.find((s) => s.id === serviceId);
    const capster = awal?.capsters.find((c) => c.id === pilihan?.capster_id);
    const hari = awal?.hari.find((h) => h.date === date);
    const terkunci = sibuk;

    function keJadwal() {
        areaJam.current.focus({ preventScroll: true });
        areaJam.current.scrollIntoView({ block: 'start' });
    }

    // Setiap kali modal dibuka: terapkan isian titipan dan muat ulang slot.
    useEffect(() => {
        setError('');
        if (permintaan.gaya) setGaya(permintaan.gaya);
        if (permintaan.nomor > 1) {
            setAwal(null);
            setSlots(null);
            segarkan();
        }
    }, [permintaan, segarkan]);

    function pilih(capster_id, time) {
        setPilihan({ capster_id, time });
        setCapsterHp(capster_id);
        setError('');
    }

    function gantiHari(baru) {
        setDate(baru);
        setPilihan(null);
    }

    function ubahSalah(kolom) {
        setSalah((s) => ({ ...s, [kolom]: undefined }));
    }

    // Satu proses dalam satu waktu, supaya klik ganda tidak membuat dua booking.
    async function sekali(proses) {
        if (sedangKirim.current) return;
        sedangKirim.current = true;
        setSibuk(true);
        setError('');
        try {
            await proses();
        } finally {
            sedangKirim.current = false;
            setSibuk(false);
        }
    }

    function kirim(e) {
        e.preventDefault();
        const form = e.currentTarget;
        const customer_phone = nomorWA(telepon);
        const s = {
            nama: nama.trim() ? undefined : 'Isi namamu dulu.',
            telepon: customer_phone ? undefined : 'Isi nomor WA yang benar, contoh 08xxxxxxxxxx.',
        };
        setSalah(s);
        const jamLewat = pilihan && date === sekarangWIB().date && pilihan.time <= sekarangWIB().time;
        if (!pilihan || !slots || jamLewat) {
            setError(jamLewat ? 'Jam itu sudah lewat. Pilih jam lain.' : 'Pilih jam dulu.');
            if (jamLewat) { setPilihan(null); segarkan(); }
            areaJam.current.focus({ preventScroll: true });
            areaJam.current.scrollIntoView({ block: 'start' });
            return;
        }
        const kolom = s.nama ? 'customer_name' : s.telepon ? 'customer_phone' : null;
        if (kolom) return form.elements[kolom].focus();

        sekali(async () => {
            let data;
            const isi = {
                service_id: serviceId,
                capster_id: pilihan.capster_id,
                date,
                time: pilihan.time,
                customer_name: nama.trim(),
                customer_phone,
            };
            // Isi sama = kunci sama. Kalau jaringan putus lalu dicoba lagi, backend mengenali permintaan yang sama.
            const teksIsi = JSON.stringify(isi);
            if (kunciKirim.current.isi !== teksIsi) kunciKirim.current = { isi: teksIsi, kunci: buatKunci() };
            try {
                data = await createBooking(isi, kunciKirim.current.kunci);
                kunciKirim.current = { isi: '', kunci: '' };
            } catch (e) {
                // Ditolak jelas oleh server (4xx): percobaan berikutnya adalah permintaan baru.
                if (e.status >= 400 && e.status < 500) kunciKirim.current = { isi: '', kunci: '' };
                setError(e.midtrans ? 'Midtrans belum bisa dihubungi. Coba lagi sebentar lagi.' : 'Booking belum berhasil. Mungkin jamnya baru saja diambil orang. Cek lagi jadwalnya, lalu coba ulang.');
                segarkan();
                return;
            }
            // Pembayaran di halaman sendiri: popup Snap tertutup kalau modal masih terbuka,
            // dan kode booking tetap ada walau halaman dimuat ulang.
            simpanBayar(data.booking_code, { snap_token: data.snap_token, expires_at: data.expires_at, gaya, bukaOtomatis: true });
            setPilihan(null);
            setGaya(null);
            onSelesai();
            router.push(`/booking/${encodeURIComponent(data.booking_code)}`);
        });
    }

    const ringkasan = (
        <dl className="divide-y divide-line border-y border-line">
            {[
                ['Layanan', service ? `${service.name} · ${durasi(service.duration_minutes)}` : '–'],
                ['Capster', capster?.name ?? 'Belum dipilih'],
                ['Waktu', pilihan && hari ? `${hari.lengkap}, ${pilihan.time}` : 'Belum dipilih'],
                ...(gaya ? [['Gaya', gaya.name]] : []),
            ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-3 py-3">
                    <dt className="text-sm text-mute">{k}</dt>
                    <dd className="font-bold">{v}</dd>
                </div>
            ))}
        </dl>
    );

    return (
        <div id="isi-booking">
        <div className="px-5 pt-6 lg:px-8 lg:py-8">
                <div className="grid gap-10 pb-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-12 lg:pb-0">
                    <div ref={areaJam} tabIndex={-1} role="group" aria-label="Pilih jadwal" className="min-w-0 scroll-mt-4 focus:outline-none">
                        {gaya && (
                            <div className="mb-8 flex items-center justify-between gap-4 border-y border-brass py-3">
                                <p role="status">
                                    <span className="font-bold text-brass">Gaya pilihanmu: {gaya.name}</span>
                                    <span className="mt-1 block text-sm text-mute">Pilih jamnya, lalu tunjukkan gaya ini ke capster waktu datang.</span>
                                </p>
                                {!terkunci && <button type="button" onClick={() => { setGaya(null); keJadwal(); }} className="min-h-11 shrink-0 px-2 text-sm font-bold underline underline-offset-4">Hapus<span className="sr-only"> gaya pilihan</span></button>}
                            </div>
                        )}

                        {awal && (
                            <>
                                <fieldset disabled={terkunci}>
                                    <legend className="text-lg font-bold">1. Pilih layanan</legend>
                                    <div className="mt-3 grid gap-2 sm:grid-cols-3">
                                        {awal.services.map((s) => (
                                            <label key={s.id} className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded border px-4 py-3 sm:min-h-20 sm:flex-col sm:items-stretch sm:p-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 ${s.id === serviceId ? 'border-brass bg-brass text-ink' : 'border-line-2 hover:border-brass'}`}>
                                                <input type="radio" name="layanan" className="sr-only" checked={s.id === serviceId} onChange={() => setServiceId(s.id)} />
                                                <span className="font-bold">{s.name}</span><span className="text-right text-sm sm:mt-2 sm:text-left">{rupiah(s.price)} · {durasi(s.duration_minutes)}</span>
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>

                                <p id="label-hari" className="mt-8 text-lg font-bold">2. Pilih hari dan jam</p>
                                <div role="group" aria-labelledby="label-hari" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
                                    {awal.hari.map((h) => (
                                        <button
                                            key={h.date}
                                            type="button"
                                            aria-pressed={h.date === date}
                                            aria-label={h.lengkap}
                                            disabled={terkunci}
                                            onClick={() => gantiHari(h.date)}
                                            className={`min-h-14 shrink-0 rounded border px-4 text-left motion-safe:transition-colors ${h.date === date ? 'border-cream bg-cream text-ink' : 'border-line-2 text-cream enabled:hover:border-brass'}`}
                                        >
                                            <span className="block text-sm font-bold">{h.nama}</span>
                                            <span className="block text-sm">{h.tanggal}</span>
                                        </button>
                                    ))}
                                </div>

                                <p className="label mb-3 mt-8 text-mute md:sr-only">Jam</p>
                                                            </>
                        )}

                        <div className="min-h-[24rem] md:mt-8" aria-busy={!slots && !gagalMuat}>
                            {gagalMuat ? (
                                <div role="alert">
                                    <p>Jadwal gagal dimuat. Cek koneksimu.</p>
                                    <button type="button" onClick={segarkan} className="btn-garis mt-4">Coba lagi</button>
                                </div>
                            ) : !slots ? (
                                <p role="status" className="text-mute">{awal && (!awal.services.length || !awal.capsters.length) ? 'Jadwal belum tersedia.' : 'Memuat jadwal…'}</p>
                            ) : jam.length === 0 ? (
                                (() => {
                                    const i = awal?.hari?.findIndex((h) => h.date === date) ?? -1;
                                    const berikut = awal?.hari?.[i + 1];
                                    return (
                                        <div role="status" className="flex flex-col items-center rounded border border-dashed border-line-2 px-6 py-14 text-center">
                                            <svg className="h-10 w-10 text-brass" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v4l3 2" /></svg>
                                            <p className="judul mt-4 text-3xl">Kursi hari ini sudah penuh</p>
                                            <p className="mt-2 max-w-xs text-sm text-mute">Jam buka sudah lewat atau semua kursi terisi. Masih banyak jam kosong di hari berikutnya.</p>
                                            {berikut && <button type="button" onClick={() => gantiHari(berikut.date)} className="btn mt-6">Lihat {berikut.nama.toLowerCase() === 'besok' ? 'besok' : berikut.nama}, {berikut.tanggal}</button>}
                                        </div>
                                    );
                                })()
                            ) : (
                                <PilihJam
                                    capsters={awal.capsters}
                                    slots={slots}
                                    jam={jam}
                                    pilihan={pilihan}
                                    capsterHp={capsterHp}
                                    onCapsterHp={setCapsterHp}
                                    onPilih={pilih}
                                    terkunci={terkunci}
                                />
                            )}
                        </div>
                    </div>

                    <aside aria-label="Ringkasan booking" className="relative overflow-hidden rounded border border-brass/40 bg-ink-2 bg-[linear-gradient(160deg,rgb(227_179_107/0.10),transparent_45%)] p-5 text-cream sm:p-7 lg:sticky lg:top-20">
                            <form id="form-booking" noValidate onSubmit={kirim}>
                                <p className="text-xs font-bold uppercase tracking-label text-brass">Langkah 3</p><h3 className="judul mt-1 text-3xl leading-display">Data dan bayar</h3>
                                <div className="mt-5" aria-live="polite">{ringkasan}</div>

                                <label htmlFor="customer_name" className="mt-5 block text-sm font-bold">Nama</label>
                                <input
                                    id="customer_name" placeholder="Contoh: Budi" name="customer_name" autoComplete="name" maxLength={100} className={inputGaya}
                                    value={nama} onChange={(e) => { setNama(e.target.value); ubahSalah('nama'); }} disabled={sibuk}
                                    aria-invalid={!!salah.nama} aria-describedby={salah.nama ? 'salah-nama' : undefined}
                                />
                                {salah.nama && <p id="salah-nama" className="mt-1 text-sm font-bold">{salah.nama}</p>}

                                <label htmlFor="customer_phone" className="mt-4 block text-sm font-bold">No WhatsApp</label>
                                <input
                                    id="customer_phone" placeholder="Contoh: 0812xxxxxxxx" name="customer_phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} className={inputGaya}
                                    value={telepon} onChange={(e) => { setTelepon(e.target.value); ubahSalah('telepon'); }} disabled={sibuk}
                                    aria-invalid={!!salah.telepon} aria-describedby={salah.telepon ? 'salah-telepon' : undefined}
                                />
                                {salah.telepon && <p id="salah-telepon" className="mt-1 text-sm font-bold">{salah.telepon}</p>}

                                <dl className="mt-6 space-y-2">
                                    <div className="flex justify-between gap-4 text-sm"><dt>Harga layanan</dt><dd>{service ? <Harga nilai={service.price} /> : '–'}</dd></div>
                                    <div className="flex justify-between gap-4 text-sm"><dt>Biaya metode bayar</dt><dd>Sesuai metode bayar</dd></div>
                                    <div className="flex items-end justify-between gap-4 border-t border-line-2 pt-3">
                                        <dt className="font-bold">Total<span className="block text-xs font-normal text-dim">belum termasuk biaya metode bayar</span></dt>
                                        <dd className="judul text-4xl leading-display text-brass">{service ? <Harga nilai={service.price} /> : '–'}</dd>
                                    </div>
                                </dl>

                                <p role="alert" className="mt-4 hidden text-sm font-bold text-brass lg:block lg:empty:hidden">{error}</p>
                                <button type="submit" disabled={sibuk || !service} className="btn tombol-bayar mt-5 min-h-12 text-base !hidden w-full lg:!inline-flex">{sibuk ? 'Memproses…' : 'Lanjut ke Pembayaran'}</button>
                                <p className="mt-4 flex items-center justify-center gap-2 text-xs text-dim"><svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3" /></svg>Pembayaran aman lewat Midtrans{PAKAI_MOCK && !MIDTRANS_ASLI ? ' (mode uji)' : ''}</p>
                            </form>
                    </aside>
                </div>
            </div>

            {/* Menempel di bawah modal. */}
                <div className="sticky bottom-0 z-30 border-t border-line-2 bg-ink px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
                    <p role="alert" className="mb-2 text-sm font-bold text-brass empty:hidden">{error}</p>
                    <div className="flex items-center justify-between gap-4 max-[359px]:flex-col max-[359px]:items-stretch max-[359px]:gap-2">
                        <div className="min-w-0">
                            <p className="truncate text-sm text-mute">{pilihan && hari ? `${hari.tanggal}, ${pilihan.time} · ${capster?.name}` : 'Belum pilih jam'}</p>
                            <p className="judul mt-1 text-2xl leading-display">{service ? <Harga nilai={service.price} /> : '–'}</p>
                        </div>
                        <button type="submit" form="form-booking" disabled={sibuk || !service} className="btn tombol-bayar !min-h-12 shrink-0 disabled:opacity-75">{sibuk ? 'Memproses…' : 'Lanjut ke Pembayaran'}</button>
                    </div>
                </div>
        </div>
    );
}
