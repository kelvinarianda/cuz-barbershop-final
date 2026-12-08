'use client';

import { useEffect, useRef, useState } from 'react';
import contoh from '@/data/mock/samples.json';
import katalogGaya from '@/data/mock/galeri.json';
import { createHairPreview, createRecommendation, PAKAI_MOCK } from '@/lib/api';
import { siapkanFoto } from '@/lib/foto';
import {
    LANDMARK_INDICES,
    getFaceLandmarker,
    validateImageBlob,
    validateVideoFrame,
} from '@/lib/mediapipeValidator';
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from '@/lib/gsap';
import Foto from './Foto';
import PanduanWajah, { BENTUK_WAJAH } from './PanduanWajah';
import { bukaBooking } from '@/lib/booking';

const BATAS_TUNGGU = 45_000;

// Foto contoh tiap gaya: dari hasil API, atau dicari di galeri berdasarkan nama.
const fotoGaya = (g) => g?.photo_url || katalogGaya.find((x) => x.name.toLowerCase() === g?.name?.toLowerCase())?.photo_url || '';

const GARIS_UKUR = [
    [LANDMARK_INDICES.foreheadTop, LANDMARK_INDICES.chinBottom],
    [LANDMARK_INDICES.leftForehead, LANDMARK_INDICES.rightForehead],
    [LANDMARK_INDICES.leftCheekbone, LANDMARK_INDICES.rightCheekbone],
    [LANDMARK_INDICES.leftCheekbone, LANDMARK_INDICES.leftJawCorner],
    [LANDMARK_INDICES.leftJawCorner, LANDMARK_INDICES.chinBottom],
    [LANDMARK_INDICES.rightCheekbone, LANDMARK_INDICES.rightJawCorner],
    [LANDMARK_INDICES.rightJawCorner, LANDMARK_INDICES.chinBottom],
];

function gambarTitikWajah(kanvas, bingkaiEl, landmarks, srcW, srcH, cermin, valid) {
    if (!kanvas || !bingkaiEl) return;
    const rect = bingkaiEl.getBoundingClientRect();
    kanvas.width = Math.round(rect.width);
    kanvas.height = Math.round(rect.height);
    const ctx = kanvas.getContext('2d');
    ctx.clearRect(0, 0, kanvas.width, kanvas.height);
    if (!landmarks || !srcW || !srcH) return;

    const skala = Math.max(kanvas.width / srcW, kanvas.height / srcH);
    const lebarGambar = srcW * skala;
    const tinggiGambar = srcH * skala;
    const geserX = (kanvas.width - lebarGambar) / 2;
    const geserY = (kanvas.height - tinggiGambar) / 2;
    const petakanX = (x) => geserX + (cermin ? 1 - x : x) * lebarGambar;
    const petakanY = (y) => geserY + y * tinggiGambar;

    ctx.fillStyle = valid ? 'rgba(237, 230, 218, 0.38)' : 'rgba(140, 131, 120, 0.35)';
    for (const lm of landmarks) {
        ctx.fillRect(petakanX(lm.x) - 1, petakanY(lm.y) - 1, 2, 2);
    }

    const titikUtama = (idx) => ({ x: petakanX(landmarks[idx].x), y: petakanY(landmarks[idx].y) });
    ctx.strokeStyle = valid ? '#E3B36B' : '#8C8378';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 3]);
    for (const [aIdx, bIdx] of GARIS_UKUR) {
        const a = titikUtama(aIdx);
        const b = titikUtama(bIdx);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
    }
    ctx.setLineDash([]);

    ctx.fillStyle = valid ? '#E3B36B' : '#8C8378';
    for (const idx of Object.values(LANDMARK_INDICES)) {
        const p = titikUtama(idx);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

export default function CekGaya() {
    const [sumber, setSumber] = useState(null); // { sample } atau { photo, url }
    const [setuju, setSetuju] = useState(false);
    const [menyiapkan, setMenyiapkan] = useState(false);
    const [menunggu, setMenunggu] = useState(false);
    const [hasil, setHasil] = useState(null);
    const [error, setError] = useState('');
    const [seret, setSeret] = useState(false);
    const [pilih, setPilih] = useState(0);
    const [pratinjauAi, setPratinjauAi] = useState({}); // { [hairstyle_id]: dataUrl }
    const [modeCermin, setModeCermin] = useState('ai'); // 'ai' | 'asli'
    const [sedangSimulasi, setSedangSimulasi] = useState(false);
    const [galatSimulasi, setGalatSimulasi] = useState('');
    const bingkai = useRef(null);
    const bingkaiHasil = useRef(null);
    const permintaanSimulasi = useRef(null);
    const areaHasil = useRef(null);
    const judulHasil = useRef(null);
    const pilihFoto = useRef(null);
    const kotakSetuju = useRef(null);
    const permintaan = useRef(null);
    const urutanFile = useRef(0);
    const [kamera, setKamera] = useState(false); // kotak kamera sedang menyala
    const [statusKamera, setStatusKamera] = useState({
        valid: false,
        bolehPotret: false,
        pesan: 'Posisikan wajah di dalam bingkai',
    });
    const video = useRef(null);
    const kanvasTitik = useRef(null);
    const aliran = useRef(null); // MediaStream kamera
    const inputSelfie = useRef(null);
    const sibuk = menunggu || menyiapkan;
    const tahap = menunggu ? 1 : hasil ? 2 : 0;

    function bersihkanKanvas() {
        const k = kanvasTitik.current;
        if (k) k.getContext('2d').clearRect(0, 0, k.width, k.height);
    }

    function tutupKamera() {
        aliran.current?.getTracks().forEach((t) => t.stop());
        aliran.current = null;
        setKamera(false);
        bersihkanKanvas();
    }

    // Kamera baru menyala setelah pengguna menekan tombol, tidak otomatis saat halaman dibuka.
    async function bukaKamera() {
        if (sibuk) return;
        setError('');
        if (!navigator.mediaDevices?.getUserMedia) {
            // Browser lama: pakai kamera bawaan HP lewat input file.
            inputSelfie.current?.click();
            return;
        }
        try {
            const s = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1600 } },
                audio: false,
            });
            ganti(null);
            aliran.current = s;
            setKamera(true);
        } catch (err) {
            setError(err?.name === 'NotAllowedError'
                ? 'Izin kamera ditolak. Izinkan kamera di pengaturan browser, atau pakai Unggah foto.'
                : err?.name === 'NotFoundError'
                    ? 'Kamera tidak ditemukan. Pakai Unggah foto atau foto contoh.'
                    : 'Kamera tidak bisa dibuka. Pakai Unggah foto atau foto contoh.');
        }
    }

    // Ambil satu bingkai dari video, potong 4:5, lalu diproses seperti foto unggahan.
    function potret() {
        const v = video.current;
        if (!v || !v.videoWidth) return;
        const tinggi = v.videoHeight;
        const lebar = Math.min(v.videoWidth, Math.round(tinggi * 0.8));
        const kanvas = document.createElement('canvas');
        kanvas.width = lebar;
        kanvas.height = Math.round(lebar * 1.25);
        const ctx = kanvas.getContext('2d');
        // Dicerminkan supaya hasilnya sama dengan yang terlihat di layar.
        ctx.translate(lebar, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(v, (v.videoWidth - lebar) / 2, (tinggi - kanvas.height) / 2, lebar, kanvas.height, 0, 0, lebar, kanvas.height);
        kanvas.toBlob((blob) => {
            tutupKamera();
            if (blob) terima(new File([blob], 'kamera.jpg', { type: 'image/jpeg' }));
        }, 'image/jpeg', 0.9);
    }

    useEffect(() => {
        if (!kamera || !video.current || !aliran.current) return undefined;
        video.current.srcObject = aliran.current;

        let batal = false;
        let rafId = null;
        let deteksiTerakhir = 0;

        setStatusKamera({
            valid: false,
            bolehPotret: false,
            pesan: 'Menyiapkan pendeteksi titik wajah…',
        });

        getFaceLandmarker('VIDEO')
            .then(() => {
                if (batal) return;
                const loop = async () => {
                    if (batal || !video.current) return;
                    const kini = performance.now();
                    if (video.current.readyState >= 2 && kini - deteksiTerakhir >= 95) {
                        deteksiTerakhir = kini;
                        try {
                            const cekWajah = await validateVideoFrame(video.current, kini);
                            if (!batal) {
                                gambarTitikWajah(
                                    kanvasTitik.current,
                                    bingkai.current,
                                    cekWajah.landmarks,
                                    video.current.videoWidth,
                                    video.current.videoHeight,
                                    true,
                                    cekWajah.valid,
                                );
                                setStatusKamera({
                                    valid: cekWajah.valid,
                                    bolehPotret: cekWajah.valid,
                                    pesan: cekWajah.message,
                                });
                            }
                        } catch {
                            if (!batal) {
                                setStatusKamera({
                                    valid: false,
                                    bolehPotret: true,
                                    pesan: 'Posisikan wajah di dalam bingkai',
                                });
                            }
                        }
                    }
                    rafId = requestAnimationFrame(loop);
                };
                rafId = requestAnimationFrame(loop);
            })
            .catch(() => {
                if (!batal) {
                    setStatusKamera({
                        valid: false,
                        bolehPotret: true,
                        pesan: 'Posisikan wajah di dalam bingkai',
                    });
                }
            });

        return () => {
            batal = true;
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [kamera]);

    // Pastikan titik MediaPipe hanya tampil saat membidik kamera, dan bersih setelah dipotret.
    useEffect(() => {
        if (!kamera) bersihkanKanvas();
    }, [kamera, sumber, tahap]);

    useEffect(() => () => {
        urutanFile.current += 1;
        permintaan.current?.abort();
        permintaanSimulasi.current?.abort();
        aliran.current?.getTracks().forEach((t) => t.stop());
    }, []);
    useEffect(() => () => { if (sumber?.url) URL.revokeObjectURL(sumber.url); }, [sumber]);
    useEffect(() => { ScrollTrigger.refresh(); }, [hasil, sumber]);

    useGSAP(() => {
        if (!menunggu) return;
        gsap.matchMedia().add(MOTION_OK, () => {
            gsap.fromTo('.garis-pindai', { y: 0 }, {
                y: () => bingkai.current.clientHeight - 2,
                duration: 0.9, ease: 'power1.inOut', repeat: -1, yoyo: true,
            });
        });
    }, { dependencies: [menunggu], scope: bingkai, revertOnUpdate: true });

    useGSAP(() => {
        if (!hasil) return;
        gsap.matchMedia().add(MOTION_OK, () => {
            gsap.from('.kartu-hasil', { opacity: 0, y: 24, duration: 0.6, stagger: 0.25, clearProps: 'all' });
            gsap.from('.panggung', { opacity: 0, scale: 0.96, duration: 0.7, ease: 'expo.out' });
        });
    }, { dependencies: [hasil], scope: areaHasil, revertOnUpdate: true });

    useEffect(() => {
        if (!hasil) return;
        judulHasil.current.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [hasil]);

    function ganti(baru) {
        urutanFile.current += 1;
        permintaanSimulasi.current?.abort();
        permintaanSimulasi.current = null;
        setSumber(baru);
        setHasil(null);
        setPratinjauAi({});
        setModeCermin('ai');
        setSedangSimulasi(false);
        setGalatSimulasi('');
        setError('');
        setMenyiapkan(false);
    }

    function unggah(e) {
        const file = e.target.files[0];
        e.target.value = ''; // supaya file yang sama bisa dipilih lagi
        terima(file);
    }

    async function terima(file) {
        if (!file) return;
        ganti(null);
        const urutan = urutanFile.current;
        setMenyiapkan(true);
        try {
            const photo = await siapkanFoto(file);
            let infoWajah = {};
            try {
                const cekWajah = await validateImageBlob(photo);
                if (!cekWajah.valid) throw Object.assign(new Error(cekWajah.message), { mediapipe: true });
                infoWajah = {
                    metrics: cekWajah.metrics,
                    landmarks: cekWajah.landmarks,
                    width: cekWajah.width,
                    height: cekWajah.height,
                };
            } catch (errMp) {
                if (errMp?.mediapipe) throw errMp;
                // Jika CDN MediaPipe sedang gagal dimuat, tetap lanjutkan ke backend Gemini.
            }
            if (urutan === urutanFile.current) ganti({ photo, url: URL.createObjectURL(photo), ...infoWajah });
        } catch (err) {
            if (urutan !== urutanFile.current) return;
            setMenyiapkan(false);
            setError(err.message);
        }
    }

    async function cek(e) {
        e.preventDefault();
        if (sibuk || permintaan.current) return;
        if (!sumber) {
            setError('Pilih foto contoh atau unggah fotomu dulu.');
            pilihFoto.current.focus({ preventScroll: true });
            pilihFoto.current.scrollIntoView({ block: 'center' });
            return;
        }
        if (!setuju) {
            setError('Centang persetujuan dulu.');
            kotakSetuju.current.focus();
            return;
        }
        setHasil(null);
        setError('');
        setMenunggu(true);
        window.scrollTo({ top: 0, behavior: 'instant' });

        const kontrol = new AbortController();
        permintaan.current = kontrol;
        const timer = setTimeout(() => kontrol.abort(), BATAS_TUNGGU);
        try {
            const muatan = sumber.photo
                ? {
                    photo: sumber.photo,
                    ...(sumber.metrics && { face_metrics: JSON.stringify(sumber.metrics) }),
                }
                : { sample_id: sumber.sample.id };
            const data = await createRecommendation(muatan, kontrol.signal);
            setPilih(0);
            setHasil(data);
        } catch {
            setError('Gaya belum bisa dicek. Coba lagi, atau pakai foto wajah yang lebih jelas dan menghadap depan.');
        } finally {
            clearTimeout(timer);
            permintaan.current = null;
            setMenunggu(false);
        }
    }

    const gaya = hasil?.styles[pilih];
    const urlSimulasiAktif = gaya ? pratinjauAi[gaya.hairstyle_id] : '';
    const tampilkanSimulasi = Boolean(urlSimulasiAktif && modeCermin === 'ai');
    const tombol = (arah) => {
        setGalatSimulasi('');
        setModeCermin('ai');
        setPilih((p) => (p + arah + hasil.styles.length) % hasil.styles.length);
    };

    useGSAP(() => {
        if (!hasil || !sedangSimulasi || !bingkaiHasil.current) return;
        gsap.matchMedia().add(MOTION_OK, () => {
            gsap.fromTo('.garis-simulasi', { y: 0 }, {
                y: () => (bingkaiHasil.current?.clientHeight ?? 320) - 2,
                duration: 1.05, ease: 'power1.inOut', repeat: -1, yoyo: true,
            });
        });
    }, { dependencies: [hasil, sedangSimulasi], scope: areaHasil, revertOnUpdate: true });

    async function simulasikanRambut() {
        if (!gaya || sedangSimulasi || !sumber) return;
        if (PAKAI_MOCK) {
            setGalatSimulasi('Nyalakan server AI untuk mencoba simulasi potongan rambut pada fotomu.');
            return;
        }
        setGalatSimulasi('');
        setSedangSimulasi(true);

        const kontrol = new AbortController();
        permintaanSimulasi.current = kontrol;
        const timer = setTimeout(() => kontrol.abort(), 95_000);

        try {
            let fileFoto = sumber.photo;
            if (!fileFoto && sumber.sample?.photo_url) {
                const resContoh = await fetch(sumber.sample.photo_url, { signal: kontrol.signal });
                const blobContoh = await resContoh.blob();
                fileFoto = new File([blobContoh], 'contoh.webp', { type: blobContoh.type || 'image/webp' });
            }
            if (!fileFoto) throw new Error('Foto tidak tersedia.');

            const data = await createHairPreview(
                {
                    photo: fileFoto,
                    hairstyle_id: gaya.hairstyle_id,
                    style_name: gaya.name,
                },
                kontrol.signal,
            );

            if (data?.preview_url) {
                setPratinjauAi((lama) => ({ ...lama, [gaya.hairstyle_id]: data.preview_url }));
                setModeCermin('ai');
            }
        } catch (err) {
            setGalatSimulasi(
                err?.status === 404
                    ? 'Server AI belum di-restart. Tekan Ctrl+C lalu jalankan ulang npm.cmd run dev di terminal server AI.'
                    : 'Server simulasi gratis sedang antre penuh. Tunggu sebentar lalu coba lagi.',
            );
        } finally {
            clearTimeout(timer);
            permintaanSimulasi.current = null;
            setSedangSimulasi(false);
        }
    }

    return (
        <section id="scan" aria-labelledby="judul-scan" className="lg:min-h-[calc(100svh-4rem)]">
            <div className="mx-auto max-w-[1200px] px-5 py-8 lg:py-10">
                <ol className="mx-auto flex max-w-md items-center text-sm font-bold">
                    {['Foto', 'Pindai', 'Hasil'].map((t, i) => (
                        <li key={t} aria-current={tahap === i ? 'step' : undefined} className={`flex items-center ${i ? 'grow' : ''}`}>
                            {i > 0 && <span className={`mx-3 h-px grow ${tahap >= i ? 'bg-brass' : 'bg-line-2'}`} />}
                            <span className={`mr-2 inline-flex h-9 w-9 items-center justify-center rounded-full border ${tahap >= i ? 'border-brass bg-brass text-ink' : 'border-dim text-mute'}`}>{i + 1}</span>
                            <span className={tahap === i ? 'text-brass' : 'text-mute'}>{t}</span>
                        </li>
                    ))}
                </ol>

                <div className={tahap === 2 ? 'hidden' : 'mt-8 grid gap-10 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-center lg:justify-center lg:gap-16'}>
                    <div className={`mx-auto w-full max-w-[16.5rem] sm:max-w-[20rem] ${tahap === 1 ? 'lg:col-span-2' : 'lg:max-w-none'}`}>
                        <div
                            ref={bingkai}
                            onDragOver={(e) => { e.preventDefault(); if (!sibuk && !kamera) setSeret(true); }}
                            onDragLeave={() => setSeret(false)}
                            onDrop={(e) => { e.preventDefault(); setSeret(false); if (!sibuk && !kamera) terima(e.dataTransfer.files[0]); }}
                            className={`relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border-2 bg-ink-2 ${seret || menunggu || kamera ? 'border-brass' : 'border-line-2'}`}
                        >
                            {kamera && (
                                <>
                                    <video ref={video} autoPlay playsInline muted aria-label="Pratinjau kamera" className="h-full w-full -scale-x-100 object-cover" />
                                    {/* Bingkai oval sebagai panduan posisi wajah */}
                                    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">
                                        <defs><mask id="lubang-wajah"><rect width="400" height="500" fill="white" /><ellipse cx="200" cy="215" rx="118" ry="155" fill="black" /></mask></defs>
                                        <rect width="400" height="500" fill="#121110" fillOpacity="0.55" mask="url(#lubang-wajah)" />
                                        <ellipse cx="200" cy="215" rx="118" ry="155" fill="none" stroke={statusKamera.valid ? '#E3B36B' : '#8C8378'} strokeWidth="3" strokeDasharray={statusKamera.valid ? undefined : '10 8'} />
                                    </svg>
                                    <p className={`absolute inset-x-0 bottom-5 px-4 text-center text-sm font-bold ${statusKamera.valid ? 'text-brass' : 'text-cream'}`}>{statusKamera.pesan}</p>
                                </>
                            )}
                            {!kamera && (sumber?.url ? <img src={sumber.url} alt="Foto yang kamu pilih" className="h-full w-full object-cover" /> : sumber?.sample?.photo_url ? <Foto src={sumber.sample.photo_url} alt={sumber.sample.name} /> : null)}
                            <canvas ref={kanvasTitik} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
                            {!kamera && !(sumber?.url || sumber?.sample?.photo_url) && <div className="absolute inset-0 flex items-center justify-center"><PanduanWajah bentuk={sumber?.sample?.name} className={`h-[68%] text-brass ${sumber ? '' : '-mt-14'}`} /></div>}
                            {!kamera && !sumber && !menyiapkan && <label htmlFor="foto-cek" className="absolute inset-0 z-10 flex cursor-pointer items-end justify-center p-6 text-center font-bold hover:text-brass">Seret foto ke sini, atau tekan untuk memilih</label>}
                            {menyiapkan && <p className="absolute inset-x-0 bottom-6 text-center">Memeriksa wajah…</p>}
                            {menunggu && <><span className="garis-pindai absolute inset-x-0 top-0 h-1 bg-brass motion-reduce:hidden" aria-hidden="true" /><span className="pointer-events-none absolute inset-0 bg-[linear-gradient(#E3B36B33_1px,transparent_1px),linear-gradient(90deg,#E3B36B33_1px,transparent_1px)] bg-[size:28px_28px]" aria-hidden="true" /></>}
                        </div>
                        {kamera && (
                            <div className="mt-4 flex justify-center gap-3">
                                <button type="button" disabled={!statusKamera.bolehPotret} onClick={potret} className="btn !min-h-12 px-7 disabled:opacity-50">Potret</button>
                                <button type="button" onClick={tutupKamera} className="btn-garis !min-h-12">Tutup kamera</button>
                            </div>
                        )}
                        {!kamera && !menunggu && sumber?.metrics && (
                            <p className="mt-3 text-center text-xs text-mute">
                                {sumber.metrics.landmark_count} titik wajah terbaca · Rasio {sumber.metrics.length_to_width_ratio} · Sudut rahang {sumber.metrics.jaw_angle_deg}°
                            </p>
                        )}
                        <p role="status" className="mt-4 min-h-6 text-center text-mute">{menunggu ? 'Sedang mengecek bentuk wajah…' : ''}</p>
                    </div>

                    <form onSubmit={cek} noValidate className={tahap === 0 ? 'min-w-0 max-w-xl' : 'hidden'}>
                        <h1 id="judul-scan" className="judul text-[clamp(2.25rem,6vw,3.5rem)]">Cari gaya yang pas buat wajahmu.</h1>
                        <p className="mt-4 text-mute">Satu wajah, menghadap depan, cahaya cukup.</p>
                        <div className="mt-6 flex flex-wrap gap-2">
                            <input id="foto-cek" aria-label="Unggah foto wajah" type="file" accept="image/*" disabled={sibuk} onChange={unggah} className="peer sr-only" />
                            <label htmlFor="foto-cek" className="btn-garis cursor-pointer peer-focus-visible:outline peer-focus-visible:outline-2">{sumber?.photo ? 'Ganti foto' : 'Unggah foto'}</label>
                            {/* Cadangan untuk browser tanpa getUserMedia: kamera bawaan HP. */}
                            <input ref={inputSelfie} id="foto-kamera" type="file" accept="image/*" capture="user" tabIndex={-1} aria-hidden="true" disabled={sibuk} onChange={unggah} className="sr-only" />
                            <button type="button" disabled={sibuk || kamera} onClick={bukaKamera} className="btn inline-flex items-center gap-2 disabled:opacity-60">
                                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
                                {sumber?.photo ? 'Potret ulang' : 'Pakai kamera'}
                            </button>
                            {sumber?.photo && <button type="button" disabled={sibuk} onClick={() => ganti(null)} className="min-h-11 px-3 text-sm font-bold underline underline-offset-4">Hapus foto</button>}
                        </div>
                        <p className="mt-2 text-xs text-mute">Kamera hanya menyala setelah kamu menekan tombol. Yang dikirim hanya satu foto, bukan video.</p>
                        <div ref={pilihFoto} tabIndex={-1} role="group" aria-labelledby="label-contoh" className="mt-7 focus:outline-none">
                            <p id="label-contoh" className="text-sm text-mute">Belum mau pakai foto sendiri? Coba contoh.</p>
                            <div className="mt-3 flex flex-wrap gap-3">
                                {contoh.map((s) => {
                                    const aktif = sumber?.sample?.id === s.id;
                                    return (
                                        <button key={s.id} type="button" aria-pressed={aktif} disabled={sibuk} onClick={() => ganti({ sample: s })} className={`flex w-24 flex-col items-center gap-2 rounded-[1.5rem] border p-3 text-xs font-bold motion-safe:transition-transform motion-safe:hover:-translate-y-1 ${aktif ? 'border-brass bg-brass text-ink' : 'border-line-2 hover:border-brass'}`}>
                                            <span className="h-16 w-16 overflow-hidden rounded-full">{s.photo_url ? <Foto src={s.photo_url} alt="" /> : <svg className="h-full w-full" viewBox="0 0 200 250" fill="none" stroke="currentColor" strokeWidth="6" aria-hidden="true"><path d={BENTUK_WAJAH(s.name)} /></svg>}</span>
                                            {s.name}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        <label className="mt-7 flex min-h-11 cursor-pointer items-start gap-3">
                            <input ref={kotakSetuju} type="checkbox" name="setuju" checked={setuju} disabled={sibuk} onChange={(e) => { setSetuju(e.target.checked); setError(''); }} className="mt-0.5 h-5 w-5 shrink-0 accent-brass" />
                            <span>Saya setuju foto ini dipakai untuk cek gaya. <strong>Foto tidak disimpan.</strong></span>
                        </label>
                        <p role="alert" className="mt-4 font-bold text-brass empty:hidden">{error}</p>
                        <button type="submit" disabled={sibuk} className="btn mt-5 !min-h-14 w-full px-10 !text-base disabled:opacity-75 sm:w-auto">Cek Gaya</button>
                        {PAKAI_MOCK && <p className="mt-4 text-sm text-mute">Mode simulasi: foto tidak dikirim ke mana pun, hasilnya data contoh.</p>}
                    </form>
                </div>

                {hasil && (
                    <div ref={areaHasil} className="mt-8">
                        <h1 ref={judulHasil} tabIndex={-1} className="text-center focus:outline-none">
                            <span className="block text-mute">Bentuk wajahmu</span>
                            <span className="judul mt-2 block break-words text-5xl text-brass">{hasil.face_shape}</span>
                        </h1>
                        {!gaya ? <p className="mt-6 text-center">Belum ada gaya yang cocok. Coba foto lain.</p> : (
                            <div className="mt-8 grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-center lg:gap-14">
                                <div className="panggung relative mx-auto w-full max-w-[18rem]">
                                    <div ref={bingkaiHasil} className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border border-line-2 bg-ink-2">
                                        {tampilkanSimulasi ? (
                                            <img src={urlSimulasiAktif} alt={`Simulasi gaya ${gaya.name} pada fotomu`} className="h-full w-full object-cover" />
                                        ) : sumber?.url ? (
                                            <img src={sumber.url} alt="Foto wajahmu" className="h-full w-full object-cover" />
                                        ) : sumber?.sample?.photo_url ? (
                                            <Foto src={sumber.sample.photo_url} alt={sumber.sample.name} />
                                        ) : null}

                                        <div className="pointer-events-none absolute inset-x-0 top-0 bg-[linear-gradient(180deg,rgba(18,17,16,0.9),rgba(18,17,16,0.42)_60%,transparent)] px-4 pb-6 pt-5">
                                            <p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-brass">
                                                Wajah {hasil.face_shape} · {gaya.name}
                                            </p>
                                        </div>

                                        {!sedangSimulasi && (
                                            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(18,17,16,0.88),rgba(18,17,16,0.35)_60%,transparent)] px-4 pb-4 pt-8 text-center">
                                                <span className="inline-block rounded-full border border-line-2 bg-ink px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-cream">
                                                    {tampilkanSimulasi ? 'Simulasi Rambut AI' : 'Foto Aslimu'}
                                                </span>
                                            </div>
                                        )}

                                        {sedangSimulasi && (
                                            <>
                                                <span className="garis-simulasi absolute inset-x-0 top-0 h-1 bg-brass motion-reduce:hidden" aria-hidden="true" />
                                                <span className="pointer-events-none absolute inset-0 bg-ink/55 bg-[linear-gradient(#E3B36B33_1px,transparent_1px),linear-gradient(90deg,#E3B36B33_1px,transparent_1px)] bg-[size:28px_28px]" aria-hidden="true" />
                                                <div className="absolute inset-x-0 bottom-5 px-4 text-center">
                                                    <p className="text-xs font-bold text-brass">Merancang gaya {gaya.name} di fotomu…</p>
                                                    <p className="mt-1 text-[0.72rem] text-cream">Sekitar 10–25 detik</p>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    <div className="mt-3">
                                        {urlSimulasiAktif ? (
                                            <div role="group" aria-label="Bandingkan sebelum dan sesudah" className="grid grid-cols-2 gap-2">
                                                <button
                                                    type="button"
                                                    aria-pressed={modeCermin === 'ai'}
                                                    onClick={() => setModeCermin('ai')}
                                                    className={`min-h-11 rounded-full border px-3 text-xs font-bold ${modeCermin === 'ai' ? 'border-brass bg-brass text-ink' : 'border-line-2 text-cream hover:border-brass'}`}
                                                >
                                                    Simulasi AI
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-pressed={modeCermin === 'asli'}
                                                    onClick={() => setModeCermin('asli')}
                                                    className={`min-h-11 rounded-full border px-3 text-xs font-bold ${modeCermin === 'asli' ? 'border-brass bg-brass text-ink' : 'border-line-2 text-cream hover:border-brass'}`}
                                                >
                                                    Foto Asli
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                disabled={sedangSimulasi}
                                                onClick={simulasikanRambut}
                                                className="btn-garis w-full !min-h-11 !px-4 !text-xs font-bold disabled:opacity-60"
                                            >
                                                {sedangSimulasi ? 'Sedang memproses simulasi…' : `Simulasikan ${gaya.name} di fotoku`}
                                            </button>
                                        )}
                                        {galatSimulasi && (
                                            <p role="alert" className="mt-2 text-center text-xs text-brass">
                                                {galatSimulasi}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <div aria-live="polite"><h2 className="judul break-words text-4xl lg:text-5xl">{gaya.name}</h2><p className="mt-4 max-w-lg leading-relaxed text-mute lg:text-lg">{gaya.reason}</p></div>
                                    <div className="mt-6 flex flex-wrap gap-3">
                                        <button type="button" onClick={() => bukaBooking({ gaya: { hairstyle_id: gaya.hairstyle_id, name: gaya.name } })} className="btn !min-h-12 px-7">Booking gaya ini<span className="sr-only">: {gaya.name}</span></button>
                                        <button type="button" onClick={() => tombol(1)} className="btn-garis !min-h-12">Gaya berikutnya</button>
                                    </div>
                                    <ol className="mt-8 grid gap-3 sm:grid-cols-3">
                                        {hasil.styles.map((g, i) => (
                                            <li key={g.hairstyle_id} className="kartu-hasil"><button type="button" aria-pressed={pilih === i} onClick={() => { setGalatSimulasi(''); setModeCermin('ai'); setPilih(i); }} className={`min-h-16 w-full rounded-[1.5rem] border px-4 text-left font-bold motion-safe:transition-transform motion-safe:hover:-translate-y-1 ${pilih === i ? 'border-brass bg-brass text-ink' : 'border-line-2 hover:border-brass'} flex items-center gap-3 py-2`}>{fotoGaya(g) && <span className="h-12 w-12 shrink-0 overflow-hidden rounded-full"><Foto src={fotoGaya(g)} alt="" /></span>}{g.name}</button></li>
                                        ))}
                                    </ol>
                                    <div className="mt-8">
                                        <p className="label text-brass">Referensi potongan {gaya.name}</p>
                                        <div className="mt-3 flex flex-wrap items-end gap-4">
                                            {fotoGaya(gaya) && <div className="h-36 w-28 overflow-hidden rounded-[1rem]"><Foto src={fotoGaya(gaya)} alt={`Contoh potongan ${gaya.name}`} /></div>}
                                            <div className="flex flex-col gap-1 text-sm font-bold">
                                                <a href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(`${gaya.name} haircut pria`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-brass">Lihat contoh lain di Google<span className="sr-only">, tab baru</span></a>
                                                <a href={`https://id.pinterest.com/search/pins/?q=${encodeURIComponent(`${gaya.name} haircut men`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-brass">Lihat di Pinterest<span className="sr-only">, tab baru</span></a>
                                            </div>
                                        </div>
                                    </div>
                                    <button type="button" onClick={() => { permintaanSimulasi.current?.abort(); setSedangSimulasi(false); setPratinjauAi({}); setHasil(null); setError(''); }} className="mt-6 min-h-11 font-bold underline underline-offset-4">Coba foto lain</button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}
