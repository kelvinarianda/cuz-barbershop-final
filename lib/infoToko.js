// Data toko yang dipakai Footer dan asisten chat. Ganti placeholder setelah data dari pemilik ada.
export const infoToko = {
    alamat: 'Jl. Patenggangan, Air Tawar Barat, Padang',
    jamBuka: 'Setiap hari, 10.00 - 21.00 WIB',
    waBooking: '0821-7160-6803',
    waKritik: '0821-7160-6803',
};

// Ubah ke true HANYA kalau nomor di atas sudah nomor asli Cuz.
// Selama false, situs tidak membuat link WA ke nomor contoh (bisa jadi milik orang lain).
export const waAsli = true;

export function linkWA(pesan, nomor = infoToko.waBooking) {
    if (!waAsli) return null;
    const angka = nomor.replace(/\D/g, '').replace(/^0/, '62');
    return `https://wa.me/${angka}?text=${encodeURIComponent(pesan)}`;
}

// Isi dengan alamat atau nama tempat persis seperti di Google Maps. Selama kosong, peta hanya menunjuk kota.
export const lokasiMaps = 'Jl. Patenggangan, Air Tawar Barat, Padang Utara, Kota Padang, Sumatera Barat';
const cariMaps = encodeURIComponent(lokasiMaps || 'Kota Padang, Sumatera Barat');
export const petaSematan = `https://www.google.com/maps?q=${cariMaps}&z=${lokasiMaps ? 16 : 12}&output=embed`;
export const petaBuka = `https://www.google.com/maps/search/?api=1&query=${cariMaps}`;
