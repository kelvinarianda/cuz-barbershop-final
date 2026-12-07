import Pricelist from '@/components/Pricelist';
import { gambar } from '@/lib/gambar';

export const metadata = { title: 'Layanan · Cuz Barbershop' };

export default function Page() {
    return <Pricelist utama foto={gambar('cukur-pisau')} alat={gambar('alat-cukur')} />;
}
