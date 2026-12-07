import { redirect } from 'next/navigation';

// Kontak sekarang bagian dari landing. Alamat lama tetap diarahkan.
export default function Page() {
    redirect('/#kontak');
}
