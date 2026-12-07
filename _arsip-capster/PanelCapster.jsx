'use client';

import { useEffect, useState } from 'react';
import { alihkanLibur } from '@/lib/staf';
import { AturJam, DaftarBooking, Kerangka, PilihHari, useHari, useStaf } from './dasar';

const KUNCI = 'cuz-capster';
const JUDUL = { antrean: 'Antreanku', jam: 'Atur jam', profil: 'Profil' };

export default function PanelCapster() {
    const data = useStaf();
    const hari = useHari();
    const [id, setId] = useState(null);
    const [aktif, setAktif] = useState('antrean');
    const [pilihHari, setDate] = useState(null);
    useEffect(() => { try { setId(JSON.parse(sessionStorage.getItem(KUNCI))); } catch {} }, []);
    const pilih = (v) => { setId(v); setAktif('antrean'); try { sessionStorage.setItem(KUNCI, JSON.stringify(v)); } catch {} };
    const date = pilihHari ?? hari[0]?.date;
    const aku = data?.capsters.find((c) => c.id === id);
    const milik = (x) => x.capster_id === id && x.date === date;
    const libur = data?.libur.some(milik);
    const sisa = data?.bookings.filter((b) => b.capster_id === id && b.date === hari[0]?.date && ['pending', 'paid'].includes(b.status) && !data.selesai.includes(b.booking_code)).length;

    return (
        <Kerangka peran="Capster" judul={aku ? JUDUL[aktif] : 'Pilih namamu'} aktif={aktif} onPilih={setAktif} menu={aku ? Object.entries(JUDUL).map(([k, n]) => [k, n, k === 'antrean' ? sisa : 0]) : []}>
            {!data || !date ? <p role="status">Memuat…</p> : !aku ? (
                <ul className="grid gap-3 sm:grid-cols-2">
                    {data.capsters.map((c) => <li key={c.id}><button type="button" onClick={() => pilih(c.id)} className="min-h-24 w-full rounded border border-line-2 bg-ink-2 p-5 text-left hover:border-brass"><span className="judul block text-4xl">{c.name}</span><span className="mt-2 block text-sm text-mute">{c.specialty}</span></button></li>)}
                </ul>
            ) : aktif === 'profil' ? (
                <>
                    <p className="judul text-5xl text-brass">{aku.name}</p><p className="mt-3 text-mute">{aku.specialty}</p>
                    <p className="mt-6">Ubah nama, keahlian, atau foto lewat admin.</p>
                    <button type="button" className="d-btn d-btn-outline mt-6" onClick={() => pilih(null)}>Ganti capster</button>
                </>
            ) : (
                <>
                    <PilihHari hari={hari} date={date} onPilih={setDate} />
                    {aktif === 'antrean' ? <DaftarBooking data={data} date={date} capsterId={id} /> : (
                        <>
                            <label className="mt-6 inline-flex min-h-11 cursor-pointer items-center gap-3 font-bold"><input type="checkbox" className="d-toggle d-toggle-primary" checked={!!libur} onChange={() => alihkanLibur(id, date)} />Aku libur di hari ini</label>
                            {libur && data.bookings.some((b) => milik(b) && ['pending', 'paid'].includes(b.status)) && <div role="status" className="d-alert d-alert-warning mt-3">Kamu masih punya booking di hari ini. Kabari admin.</div>}
                            <p className="mt-4 text-mute">Tekan jam untuk menutup atau membukanya.</p>
                            <AturJam data={data} date={date} capsterId={id} />
                        </>
                    )}
                </>
            )}
        </Kerangka>
    );
}
