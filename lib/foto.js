const MAKS_BYTE = 15 * 1024 * 1024;
const MAKS_SISI = 1280;

// Mengecilkan foto dan membuang metadata (termasuk lokasi) sebelum dikirim.
export async function siapkanFoto(file) {
    if (!file.type.startsWith('image/')) throw new Error('Pilih file foto, misalnya JPG atau PNG.');
    if (file.size > MAKS_BYTE) throw new Error('Foto terlalu besar. Maksimal 15 MB.');

    let gambar;
    try {
        gambar = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
        throw new Error('Foto tidak bisa dibuka. Coba foto JPG atau PNG lain.');
    }
    const skala = Math.min(1, MAKS_SISI / Math.max(gambar.width, gambar.height));
    const kanvas = document.createElement('canvas');
    kanvas.width = Math.max(1, Math.round(gambar.width * skala));
    kanvas.height = Math.max(1, Math.round(gambar.height * skala));
    const ctx = kanvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, kanvas.width, kanvas.height);
    ctx.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
    gambar.close();

    const blob = await new Promise((r) => kanvas.toBlob(r, 'image/jpeg', 0.88));
    if (!blob) throw new Error('Foto tidak bisa diproses. Coba foto lain.');
    return new File([blob], 'foto.jpg', { type: 'image/jpeg' });
}
