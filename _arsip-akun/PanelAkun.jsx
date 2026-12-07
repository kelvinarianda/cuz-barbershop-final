'use client';

import Link from 'next/link';
import { useState } from 'react';
import { rupiah, sekarangWIB, tanggalLengkap } from '@/lib/format';
import { useSesi } from '@/lib/sesi';
import { Angka } from '../Penghitung';
import { Kartu, Kerangka, STATUS, WARNA, useStaf } from './dasar';

const IKON = { jadwal: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4', riwayat: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v4l3 2' };

export default function PanelAkun() {
    const sesi = useSesi('pelanggan');
    const data = useStaf();
    const [aktif, setAktif] = useState('jadwal');
    const kini = sekarangWIB();
    const punyaku = (data?.bookings ?? []).filter((b) => sesi && b.customer_phone === sesi.hp).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
    const nanti = (b) => ['pending', 'paid'].includes(b.status) && !data.selesai.includes(b.booking_code) && `${b.date}${b.time}` >= `${kini.date}${kini.time}`;
    const daftar = punyaku.filter((b) => (aktif === 'jadwal' ? nanti(b) : !nanti(b)));
    return (
        <Kerangka
            peran="pelanggan" nama={sesi?.nama} aktif={aktif} onPilih={setAktif}
            judul={aktif === 'jadwal' ? 'Jadwalku' : 'Riwayat'} ket={aktif === 'jadwal' ? 'Booking yang akan datang.' : 'Booking yang sudah lewat, selesai, atau batal.'}
            grup={[['Booking', [['jadwal', 'Jadwalku', IKON.jadwal, punyaku.filter((b) => data && nanti(b)).length], ['riwayat', 'Riwayat', IKON.riwayat, 0]]]]}
            aksi={<Link href="/layanan" className="d-btn d-btn-primary">Booking lagi</Link>}
        >
            {data && sesi && (
                <div className="mb-5 overflow-hidden rounded-[8px] bg-ink p-6 text-cream lg:p-8">
                    <p className="text-sm text-mute">Halo, {sesi.nama}</p>
                    <p className="mt-2 text-2xl font-bold lg:text-3xl">{punyaku.some(nanti) ? `Jadwal berikutnya ${tanggalLengkap(punyaku.find(nanti).date)}, ${punyaku.find(nanti).time}` : 'Belum ada jadwal berikutnya'}</p>
                    <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">{[['Akan datang', punyaku.filter(nanti).length, 'text-brass'], ['Lunas', punyaku.filter((b) => b.status === 'paid').length, 'text-cream'], ['Total booking', punyaku.length, 'text-cream']].map(([k, v, w]) => <div key={k} className="flex flex-col-reverse"><dt className="text-sm text-mute">{k}</dt><dd className={`text-3xl font-bold ${w}`}><Angka key={v} nilai={v} /></dd></div>)}</dl>
                </div>
            )}
            {!data ? <p role="status">Memuat…</p> : daftar.length === 0 ? <Kartu judul="Masih kosong"><p className="text-redup">{aktif === 'jadwal' ? 'Kamu belum punya jadwal.' : 'Belum ada riwayat.'}</p></Kartu> : (
                <ul className="grid gap-4 md:grid-cols-2">
                    {daftar.map((b) => {
                        const s = data.services.find((x) => x.id === b.service_id);
                        return (
                            <li key={b.booking_code}>
                                <Kartu judul={`${tanggalLengkap(b.date)}, ${b.time}`} aksi={<span className={`d-badge ${data.selesai.includes(b.booking_code) ? 'd-badge-info' : WARNA[b.status]}`}>{data.selesai.includes(b.booking_code) ? 'Selesai' : STATUS[b.status]}</span>}>
                                    <dl className="mt-2 grid grid-cols-[6rem_1fr] gap-y-1 text-sm">
                                        {[['Layanan', s?.name ?? '-'], ['Capster', data.capsters.find((c) => c.id === b.capster_id)?.name ?? '-'], ['Harga', s ? rupiah(s.price) : '-'], ['Kode', b.booking_code]].map(([k, v]) => <div key={k} className="contents"><dt className="text-redup">{k}</dt><dd className="font-medium">{v}</dd></div>)}
                                    </dl>
                                    <div className="mt-3"><Link href={`/booking/${encodeURIComponent(b.booking_code)}`} className={`d-btn ${b.status === 'pending' && nanti(b) ? 'd-btn-primary' : 'd-btn-outline'}`}>{b.status === 'pending' && nanti(b) ? 'Lihat dan bayar' : 'Lihat detail'}</Link></div>
                                </Kartu>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Kerangka>
    );
}
