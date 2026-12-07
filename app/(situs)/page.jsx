import AjakanGaya from '@/components/AjakanGaya';
import CaraBooking from '@/components/CaraBooking';
import Hero from '@/components/Hero';
import JadwalAjakan from '@/components/JadwalAjakan';
import KilasDemo from '@/components/KilasDemo';
import Kontak from '@/components/Kontak';
import Marquee from '@/components/Marquee';
import Pricelist from '@/components/Pricelist';
import Tanya from '@/components/Tanya';
import TentangKami from '@/components/TentangKami';
import TumpukanGaleri from '@/components/TumpukanGaleri';
import { gambar } from '@/lib/gambar';

// data-nav: menu yang menyala selama bagian itu terlihat.
export default function Home() {
    return (
        <>
            <div data-nav="/"><Hero foto={['hero-kursi', 'suasana-lampu', 'potong-gunting', 'cukur-pisau'].map(gambar)} /><Marquee /></div>
            <div data-nav="/"><CaraBooking /></div>
            <div data-nav="/"><JadwalAjakan foto={gambar('gunting-sasak')} /></div>
            <div data-nav="/"><KilasDemo /></div>
            <div data-nav="/#about"><TentangKami foto={gambar('suasana-kursi')} lampu={gambar('suasana-lampu')} alat={gambar('alat-cukur')} /></div>
            <div data-nav="/layanan"><Pricelist foto={gambar('cukur-pisau')} alat={gambar('alat-cukur')} /></div>
            <div data-nav="/cek-gaya"><AjakanGaya foto={gambar('janggut-hitam-putih')} /></div>
            <div data-nav="/galeri"><TumpukanGaleri /></div>
            <div data-nav="/"><Tanya /></div>
            <div data-nav="/#kontak"><Kontak /></div>
        </>
    );
}
