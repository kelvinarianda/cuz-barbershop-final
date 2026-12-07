// Nilai 0 berarti datanya belum ada, jadi tampil sebagai placeholder.
export const rupiah = (n) => (n > 0 ? `Rp${Math.round(n).toLocaleString('id-ID')}` : 'Tanya kasir');
export const durasi = (n) => (n > 0 ? `${n} menit` : '-');

const WIB = 'Asia/Jakarta';

const tanggalISO = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: WIB }).format(d);

export function sekarangWIB() {
    const d = new Date();
    const time = new Intl.DateTimeFormat('en-GB', { timeZone: WIB, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
    return { date: tanggalISO(d), time };
}

export function daftarHari(jumlah) {
    const kini = Date.now();
    return Array.from({ length: jumlah }, (_, i) => {
        const d = new Date(kini + i * 86_400_000);
        const f = (opsi) => new Intl.DateTimeFormat('id-ID', { timeZone: WIB, ...opsi }).format(d);
        return {
            date: tanggalISO(d),
            nama: i === 0 ? 'Hari ini' : i === 1 ? 'Besok' : f({ weekday: 'long' }),
            tanggal: f({ day: 'numeric', month: 'short' }),
            lengkap: f({ weekday: 'long', day: 'numeric', month: 'long' }),
        };
    });
}

export function batasBayar(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    const f = (opsi) => new Intl.DateTimeFormat('id-ID', { timeZone: WIB, ...opsi }).format(d);
    return `${f({ day: 'numeric', month: 'long' })}, ${f({ hour: '2-digit', minute: '2-digit' })} WIB`;
}

// Mengembalikan 628xxxxxxxxxx, atau null kalau bukan nomor HP Indonesia.
export function nomorWA(teks) {
    const angka = teks.replace(/[\s().+-]/g, '');
    const cocok = /^(?:62|0)?(8\d{7,11})$/.exec(angka);
    return cocok ? `62${cocok[1]}` : null;
}

export function tanggalLengkap(date) {
    const d = new Date(`${date}T12:00:00+07:00`);
    if (Number.isNaN(d.getTime())) return date;
    return new Intl.DateTimeFormat('id-ID', { timeZone: WIB, weekday: 'long', day: 'numeric', month: 'long' }).format(d);
}
