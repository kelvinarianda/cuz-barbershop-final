import Link from 'next/link';
import Foto from './Foto';
import JudulSection from './JudulSection';
import Magnet from './Magnet';

export default function AjakanGaya({ foto }) {
    return (
        <section id="scan" aria-labelledby="judul-scan" className="relative overflow-hidden">
            <div className="foto-pudar absolute inset-y-0 left-0 w-full -scale-x-100 opacity-25 lg:w-3/5 lg:opacity-60"><Foto {...foto} /></div>
            <div className="relative mx-auto grid max-w-[1200px] gap-10 px-5 py-20 lg:grid-cols-2 lg:items-center lg:py-28">
                <div className="lg:col-start-2">
                    <JudulSection id="judul-scan" label="05 · Cek gaya">Bingung mau potong apa?</JudulSection>
                    <p className="mt-6 max-w-md leading-relaxed text-cream lg:text-lg">Kasih satu foto wajahmu. Kami carikan tiga gaya yang cocok, lengkap dengan alasannya.</p>
                    <Magnet><Link href="/cek-gaya" className="btn mt-8 !min-h-14 px-9 !text-base">Mulai cek gaya</Link></Magnet>
                </div>
            </div>
        </section>
    );
}
