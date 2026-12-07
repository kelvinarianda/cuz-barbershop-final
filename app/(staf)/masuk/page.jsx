import Masuk from '@/components/staf/Masuk';
import { gambar } from '@/lib/gambar';

export const metadata = { title: 'Masuk · Cuz Barbershop', robots: { index: false } };

export default function Page() {
    return <Masuk foto={['hero-kursi', 'potong-gunting', 'janggut-hitam-putih'].map(gambar)} />;
}
