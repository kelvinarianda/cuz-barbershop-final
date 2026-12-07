import { existsSync } from 'node:fs';
import { join } from 'node:path';

// Taruh foto di public/images dengan nama ini; halaman memakainya otomatis (saat build ulang).
const daftar = {
    'hero-kursi': ['Kursi kulit barbershop di depan dinding bata', 'Foto kursi kulit, dinding bata'],
    'suasana-kursi': ['Deretan kursi barbershop di ruangan redup', 'Foto deretan kursi, ruangan redup'],
    'suasana-lampu': ['Interior barbershop dengan lampu gantung', 'Foto interior, lampu gantung'],
    'potong-gunting': ['Capster memotong rambut dengan gunting', 'Foto potong rambut dengan gunting'],
    'cukur-pisau': ['Merapikan dengan pisau cukur', 'Foto cukur dengan pisau'],
    'gunting-sasak': ['Merapikan rambut dengan gunting sasak', 'Foto gunting sasak'],
    'alat-cukur': ['Mesin cukur dan alat potong', 'Foto mesin cukur dan alat'],
    'janggut-hitam-putih': ['Merapikan janggut, hitam putih', 'Foto rapikan janggut, hitam putih'],
};

export function gambar(nama) {
    const [alt, isi] = daftar[nama];
    const ext = ['webp', 'jpg', 'jpeg', 'png'].find((x) => existsSync(join(process.cwd(), 'public', 'images', `${nama}.${x}`)));
    return { src: ext ? `/images/${nama}.${ext}` : '', alt, isi: `[${isi}]` };
}
