// Penyimpanan demo di localStorage, dipakai bersama oleh situs, /admin, dan /capster.
import services from '@/data/mock/services.json';
import capsters from '@/data/mock/capsters.json';
import slots from '@/data/mock/slots.json';
import { daftarHari, sekarangWIB } from '@/lib/format';

const KUNCI = 'cuz-demo-v7'; // naikkan versi kalau data contoh berubah

// Booking contoh supaya panel admin tidak kosong saat demo. Ditandai contoh: true.
const NAMA = ['Raka', 'Dimas', 'Fajar', 'Ilham', 'Bayu', 'Rizky', 'Arif', 'Yoga', 'Hafiz', 'Naufal', 'Rendi', 'Zaki', 'Farhan', 'Aldi', 'Gilang', 'Iqbal', 'Reza', 'Tegar', 'Wahyu', 'Daffa'];
function bookingContoh() {
    const hari = daftarHari(7);
    const kini = sekarangWIB();
    let acak = 7;
    const r = () => { acak = (acak * 9301 + 49297) % 233280; return acak / 233280; };
    const bookings = [];
    const selesai = [];
    let n = 0;
    hari.forEach((h, i) => {
        const isi = i === 0 ? 0.6 : Math.max(0.15, 0.5 - i * 0.06);
        capsters.forEach((c) => {
            slots.forEach(({ time }) => {
                if (r() > isi) return;
                n += 1;
                const lewat = i === 0 && time <= kini.time;
                const walkin = r() < 0.15;
                const lunas = lewat || r() < 0.78;
                const code = `CUZ-D${String(n).padStart(3, '0')}`;
                bookings.push({
                    booking_code: code, contoh: true, walkin,
                    customer_name: NAMA[Math.floor(r() * NAMA.length)],
                    customer_phone: walkin ? '' : `62812${String(Math.floor(r() * 9e7)).padStart(8, '0')}`,
                    date: h.date, time, capster_id: c.id,
                    service_id: services[Math.floor(r() * services.length)].id,
                    status: walkin && !lewat ? 'pending' : lunas ? 'paid' : 'pending',
                    dibuat: Date.now() - Math.floor(r() * 30 * 3600_000) - 5 * 60_000,
                });
                if (lewat) selesai.push(code);
            });
        });
    });
    return { bookings, selesai };
}

// tutup: [{capster_id, date, time}], libur: [{capster_id, date}], selesai: [booking_code]
const kosong = () => {
    const contoh = typeof window === 'undefined' ? { bookings: [], selesai: [] } : bookingContoh();
    return { services, capsters, bookings: contoh.bookings, tutup: [], libur: [], selesai: contoh.selesai, nomor: 0 };
};
let memori = null; // cadangan kalau localStorage diblokir

export function baca() {
    try {
        const isi = localStorage.getItem(KUNCI);
        if (isi) return { ...kosong(), ...JSON.parse(isi) };
        // Simpan data contoh sekali supaya angkanya sama di semua tab.
        const awal = memori ?? kosong();
        memori = awal;
        try { localStorage.setItem(KUNCI, JSON.stringify(awal)); } catch {}
        return awal;
    } catch {
        return memori ?? kosong();
    }
}

export function ubah(fungsi) {
    const data = structuredClone(baca());
    const hasil = fungsi(data);
    memori = data;
    try { localStorage.setItem(KUNCI, JSON.stringify(data)); } catch {}
    window.dispatchEvent(new Event('cuz:demo-berubah'));
    return hasil;
}

export function hapusDemo() {
    memori = null;
    try { localStorage.removeItem(KUNCI); } catch {}
    window.dispatchEvent(new Event('cuz:demo-berubah'));
}

// Memberi tahu kalau data berubah di tab ini atau tab lain.
export function langganan(fungsi) {
    const tabLain = (e) => (e.key === KUNCI || e.key === null) && fungsi();
    window.addEventListener('cuz:demo-berubah', fungsi);
    window.addEventListener('storage', tabLain);
    return () => {
        window.removeEventListener('cuz:demo-berubah', fungsi);
        window.removeEventListener('storage', tabLain);
    };
}
