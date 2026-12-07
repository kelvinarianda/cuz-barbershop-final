// detail boleh berisi { gaya: {hairstyle_id, name}, service_id, capster_id }
export function bukaBooking(detail = {}) {
    window.dispatchEvent(new CustomEvent('cuz:booking', { detail }));
}

// snap_token tidak ada di GET /api/bookings/{code}, jadi disimpan selama tab terbuka.
const kunci = (code) => `cuz-bayar-${code}`;
const memori = new Map();

export function simpanBayar(code, data) {
    memori.set(code, data);
    try { sessionStorage.setItem(kunci(code), JSON.stringify(data)); } catch {}
}

export function bacaBayar(code) {
    try {
        const isi = sessionStorage.getItem(kunci(code));
        if (isi) return JSON.parse(isi);
    } catch {}
    return memori.get(code) ?? null;
}

// crypto.randomUUID hanya ada di HTTPS atau localhost, getRandomValues ada di mana-mana.
export function buatKunci() {
    return [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('');
}
