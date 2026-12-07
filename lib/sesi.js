// Sesi DEMO di browser. Ini bukan pengaman: login asli dan hak akses harus dicek backend.
import { useEffect, useState } from 'react';
import { PAKAI_MOCK } from './api';

const KUNCI = 'cuz-sesi';
export const DEMO_ADMIN = { email: 'admin@cuz.demo', sandi: 'cuzdemo' };

const simpan = (s) => { try { sessionStorage.setItem(KUNCI, JSON.stringify(s)); } catch {} };
export function bacaSesi() { try { return JSON.parse(sessionStorage.getItem(KUNCI)); } catch { return null; } }
export function keluar() { try { sessionStorage.removeItem(KUNCI); } catch {} }

export function masukAdmin(email, sandi) {
    if (!PAKAI_MOCK || email.trim().toLowerCase() !== DEMO_ADMIN.email || sandi !== DEMO_ADMIN.sandi) return false;
    simpan({ peran: 'admin' });
    return true;
}

// undefined = belum dibaca, null = belum masuk atau peran lain.
export function useSesi(peran) {
    const [sesi, setSesi] = useState(undefined);
    useEffect(() => { const s = bacaSesi(); setSesi(s?.peran === peran ? s : null); }, [peran]);
    return sesi;
}
