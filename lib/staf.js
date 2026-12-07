// Data untuk /admin. Kontrak staf BELUM ada, jadi ini hanya jalan di mode simulasi.
// Usulan endpoint ada di docs/USULAN-KONTRAK-STAF.md.
import { baca, ubah } from './mock/simpanan';
export { tambahLangsung } from './mock/backend';

const sama = (a) => (b) => a.capster_id === b.capster_id && a.date === b.date && a.time === b.time;

function alihkan(daftar, item) {
    const i = daftar.findIndex(sama(item));
    if (i >= 0) daftar.splice(i, 1);
    else daftar.push(item);
}

export const bacaStaf = baca;

export const alihkanSelesai = (code) => ubah((d) => {
    const i = d.selesai.indexOf(code);
    if (i >= 0) d.selesai.splice(i, 1);
    else d.selesai.push(code);
});

export const batalkan = (code) => ubah((d) => {
    const b = d.bookings.find((x) => x.booking_code === code);
    if (b?.status === 'pending') b.status = 'cancelled';
});

export const alihkanTutup = (capster_id, date, time) => ubah((d) => alihkan(d.tutup, { capster_id, date, time }));
export const alihkanLibur = (capster_id, date) => ubah((d) => alihkan(d.libur, { capster_id, date }));

// jenis: 'services' atau 'capsters'
export const simpanItem = (jenis, item) => ubah((d) => {
    const i = d[jenis].findIndex((x) => x.id === item.id);
    if (i >= 0) d[jenis][i] = item;
    else d[jenis].push({ ...item, id: Math.max(0, ...d[jenis].map((x) => x.id)) + 1 });
});

// Item yang masih punya booking aktif tidak boleh dihapus.
export const hapusItem = (jenis, id) => ubah((d) => {
    const kolom = jenis === 'services' ? 'service_id' : 'capster_id';
    const dipakai = d.bookings.some((b) => b[kolom] === id && ['pending', 'paid'].includes(b.status) && !d.selesai.includes(b.booking_code));
    if (dipakai) return false;
    d[jenis] = d[jenis].filter((x) => x.id !== id);
    return true;
});
