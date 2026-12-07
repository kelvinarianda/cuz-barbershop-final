import Link from 'next/link';
import { infoToko, linkWA, lokasiMaps, petaSematan } from '@/lib/infoToko';
import TombolBooking from './TombolBooking';

const ikon = { pin: 'M12 21c-4-5-6-8-6-11a6 6 0 1 1 12 0c0 3-2 6-6 11ZM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z', jam: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v4l3 2', chat: 'M4 5h16v11H9l-5 4V5z' };

export default function Kontak() {
    const isi = [['pin', 'Alamat', infoToko.alamat], ['jam', 'Jam buka', infoToko.jamBuka], ['chat', 'WA booking', infoToko.waBooking, linkWA('Halo Cuz, aku mau tanya soal booking.')], ['chat', 'WA kritik dan saran', infoToko.waKritik, linkWA('Halo Cuz, aku mau kasih kritik dan saran.', infoToko.waKritik)]];
    return (
        <section id="kontak" aria-labelledby="judul-kontak" className="mx-auto max-w-[1200px] px-5 py-16 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
                <div>
                    <p className="label text-brass">07 · Kontak</p>
                    <h2 id="judul-kontak" className="judul mt-5 text-[clamp(2rem,6vw,3.5rem)]">Mampir atau chat dulu.</h2>
                    <ul className="mt-8 grid gap-2">
                        {isi.map(([i, k, v, href]) => (
                            <li key={k} data-muncul="kiri" className="group flex items-center gap-5 rounded-[1.5rem] px-3 py-3 hover:bg-ink-2 motion-safe:transition-colors">
                                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brass text-brass group-hover:bg-brass group-hover:text-ink motion-safe:transition-transform motion-safe:group-hover:-rotate-12"><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d={ikon[i]} /></svg></span>
                                <div><p className="text-sm text-mute">{k}</p>{href ? <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">{v}<span className="sr-only">, buka WhatsApp</span></a> : <p className="mt-1 font-bold">{v}</p>}</div>
                            </li>
                        ))}
                    </ul>
                    <div className="mt-8 flex flex-wrap gap-3"><TombolBooking /><Link href="/booking" className="btn-garis">Cek booking</Link></div>
                </div>
                <div data-muncul="kanan">
                    {/* Peta polos tanpa bingkai; tombol "Buka di Maps" sudah ada di dalam peta Google. */}
                    <iframe title="Peta lokasi Cuz di Google Maps" src={petaSematan} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[26rem] w-full rounded-[12px] border-0 bg-ink-2" />
                    {!lokasiMaps && <p className="py-3 text-sm text-mute">Peta masih menunjuk Kota Padang. Titik tokonya menyusul.</p>}
                </div>
            </div>
        </section>
    );
}
