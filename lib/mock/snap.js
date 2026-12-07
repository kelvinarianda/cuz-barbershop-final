// Pengganti window.snap saat backend belum ada. Tidak meniru tampilan Midtrans.
import { webhookPalsu } from './backend';

export function pay(snapToken, { onSuccess, onPending, onError, onClose }) {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-labelledby', 'judul-simulasi');
    dialog.className = 'm-auto w-[min(26rem,calc(100%-2.5rem))] rounded border border-line-2 bg-ink-2 p-6 text-cream backdrop:bg-ink/80';
    let hasil = 'batal';
    const tombol = (data, teks, gaya = 'btn-garis') => `<button type="button" class="${gaya}" ${data}>${teks}</button>`;
    const gambar = (judul, isi) => { dialog.innerHTML = `<h2 id="judul-simulasi" class="judul text-3xl">${judul}</h2><p class="mt-3 text-sm text-mute">Simulasi. Tidak ada uang yang dibayar.</p><div class="mt-6 grid gap-3">${isi}</div>`; };
    const metode = () => gambar('Pilih cara bayar', ['QRIS', 'E-wallet', 'Transfer bank'].map((m) => tombol(`data-metode="${m}"`, m)).join('') + tombol('data-hasil="batal"', 'Tutup'));
    const bayar = (m) => gambar(m, tombol('data-hasil="sukses"', 'Bayar berhasil', 'btn') + tombol('data-hasil="tertunda"', 'Bayar nanti') + tombol('data-hasil="kedaluwarsa"', 'Waktu bayar habis') + tombol('data-kembali', 'Ganti cara bayar'));

    dialog.addEventListener('click', (e) => {
        const t = e.target.closest('button');
        if (!t) return;
        if (t.dataset.metode) { bayar(t.dataset.metode); dialog.querySelector('button').focus(); }
        else if ('kembali' in t.dataset) { metode(); dialog.querySelector('button').focus(); }
        else { hasil = t.dataset.hasil; dialog.close(); }
    });
    dialog.addEventListener('close', () => {
        dialog.remove();
        if (hasil === 'sukses') { webhookPalsu(snapToken, 'paid'); onSuccess(); }
        else if (hasil === 'tertunda') onPending();
        else if (hasil === 'kedaluwarsa') { webhookPalsu(snapToken, 'expired'); onError(); }
        else onClose();
    });
    metode();
    document.body.append(dialog);
    dialog.showModal();
}
