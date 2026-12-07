import TentangKami from '@/components/TentangKami';
import { gambar } from '@/lib/gambar';

export const metadata = { title: 'Tentang Kami · Cuz Barbershop' };

export default function Page() {
    return <TentangKami utama foto={gambar('suasana-kursi')} lampu={gambar('suasana-lampu')} alat={gambar('alat-cukur')} />;
}
