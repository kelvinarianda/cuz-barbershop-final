import Foto from './Foto';
import JudulSection from './JudulSection';
import Magnet from './Magnet';
import TombolBooking from './TombolBooking';

export default function JadwalAjakan({ foto }) {
    return (
        <section id="jadwal" aria-labelledby="judul-jadwal" className="relative overflow-hidden">
            {/* Foto jadi latar yang memudar, bukan kotak. */}
            <div className="foto-pudar absolute inset-y-0 right-0 w-full opacity-30 lg:w-3/5 lg:opacity-60"><Foto {...foto} /></div>
            <div className="relative mx-auto max-w-[1200px] px-5 py-20 lg:py-32">
                <div className="max-w-xl">
                    <JudulSection id="judul-jadwal" label="02 · Jadwal booking">Pilih jam. Kursinya buat kamu.</JudulSection>
                    <p data-muncul="naik" className="mt-6 max-w-md leading-relaxed text-cream lg:text-lg">Lihat jam kosong tiap capster, lalu bayar tanpa pindah ke aplikasi lain.</p>
                    <Magnet><TombolBooking className="btn mt-8 !min-h-14 px-9 !text-base">Lihat jam kosong</TombolBooking></Magnet>
                </div>
            </div>
        </section>
    );
}
