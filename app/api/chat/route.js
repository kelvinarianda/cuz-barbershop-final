// Asisten chat Cuz. Hanya meneruskan percakapan ke LLM; tidak menyimpan isi chat.
// Alat (cekSlot, isiFormBooking) dijalankan di browser, jadi AI tidak pernah membuat booking atau pembayaran.
import servicesMock from '@/data/mock/services.json';
import capstersMock from '@/data/mock/capsters.json';
import { infoToko } from '@/lib/infoToko';

export const runtime = 'nodejs';

const MAKS_PESAN_USER = 20;
const MAKS_PANJANG = 500;

function penyedia() {
    if (process.env.SUMOPOD_API_KEY) {
        return { url: 'https://ai.sumopod.com/v1/chat/completions', key: process.env.SUMOPOD_API_KEY, model: process.env.CHAT_MODEL || 'gpt-4o-mini' };
    }
    if (process.env.GEMINI_API_KEY) {
        // Endpoint Gemini yang kompatibel dengan format OpenAI.
        return { url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', key: process.env.GEMINI_API_KEY, model: process.env.CHAT_MODEL || 'gemini-2.5-flash' };
    }
    return null;
}

// Data layanan dan capster: dari backend kalau ada, kalau belum dari data palsu.
async function dataToko() {
    const api = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
    if (!api) return { services: servicesMock, capsters: capstersMock };
    const ambil = (p) => fetch(api + p, { cache: 'no-store', headers: { Accept: 'application/json' } }).then((r) => {
        if (!r.ok) throw new Error(`${p} ${r.status}`);
        return r.json();
    });
    const [services, capsters] = await Promise.all([ambil('/api/services'), ambil('/api/capsters')]);
    return { services, capsters };
}

function hariIniWIB() {
    const f = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit' });
    const b = Object.fromEntries(f.formatToParts(new Date()).map((p) => [p.type, p.value]));
    return `${b.weekday}, ${b.year}-${b.month}-${b.day}`;
}

function promptSistem({ services, capsters }) {
    return `Kamu asisten chat Cuz, barbershop di Padang. Jawab dalam bahasa Indonesia yang santai dan singkat (maksimal 3 kalimat), tanpa emoji dan tanpa format markdown.

Hari ini (WIB): ${hariIniWIB()}.

DATA TOKO (satu-satunya sumber jawabanmu):
- Alamat: ${infoToko.alamat}
- Jam buka: ${infoToko.jamBuka}
- WhatsApp booking: ${infoToko.waBooking}
- Layanan (id, nama, durasi menit, harga rupiah, deskripsi):
${services.map((s) => `  - id ${s.id}: ${s.name}, ${s.duration_minutes} menit, Rp${s.price}, ${s.description}`).join('\n')}
- Capster (id, nama, keahlian):
${capsters.map((c) => `  - id ${c.id}: ${c.name}, ${c.specialty}`).join('\n')}

ATURAN:
1. Jawab hanya dari DATA TOKO dan hasil alat. Jangan mengarang harga, jam, promo, atau nama capster.
2. Kalau data berisi teks dalam kurung siku seperti [ALAMAT] atau harga Rp0, artinya data itu belum diisi: bilang informasinya belum tersedia dan sarankan menghubungi WhatsApp ${infoToko.waBooking}.
3. Kalau pertanyaan di luar barbershop Cuz atau kamu tidak tahu jawabannya, sarankan menghubungi WhatsApp ${infoToko.waBooking}.
4. Untuk jadwal kosong, panggil cekSlot. Ubah kata seperti "besok" atau "Sabtu" jadi tanggal YYYY-MM-DD berdasarkan hari ini. Kalau layanan belum jelas, tanya dulu.
5. Kamu TIDAK BISA membuat booking, mengonfirmasi booking, atau menerima pembayaran. Kalau pengunjung mau booking, panggil isiFormBooking supaya form terbuka, lalu bilang dia tinggal mengisi nama, nomor WhatsApp, dan membayar di form itu.
6. Untuk saran gaya rambut, arahkan ke fitur Cek Gaya di menu.`;
}

const alat = [
    {
        type: 'function',
        function: {
            name: 'cekSlot',
            description: 'Melihat jam yang masih kosong untuk satu tanggal dan satu layanan, untuk semua capster.',
            parameters: {
                type: 'object',
                properties: {
                    date: { type: 'string', description: 'Tanggal format YYYY-MM-DD (WIB)' },
                    service_id: { type: 'integer', description: 'id layanan dari DATA TOKO' },
                },
                required: ['date', 'service_id'],
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'isiFormBooking',
            description: 'Membuka form booking di halaman dan mengisi pilihan awal. Tidak membuat booking. Semua isian boleh dikosongkan.',
            parameters: {
                type: 'object',
                properties: {
                    service_id: { type: 'integer' },
                    capster_id: { type: 'integer' },
                    date: { type: 'string', description: 'YYYY-MM-DD' },
                    time: { type: 'string', description: 'HH:MM, harus jam yang kosong menurut cekSlot' },
                },
            },
        },
    },
];

// Hanya bentuk pesan yang dikenal yang diteruskan ke LLM.
function bersihkan(messages) {
    if (!Array.isArray(messages) || messages.length > 80) return null;
    const hasil = [];
    for (const m of messages) {
        if (m?.role === 'user' && typeof m.content === 'string') {
            hasil.push({ role: 'user', content: m.content.slice(0, MAKS_PANJANG) });
        } else if (m?.role === 'assistant') {
            const pesan = { role: 'assistant', content: typeof m.content === 'string' ? m.content : null };
            if (Array.isArray(m.tool_calls)) {
                pesan.tool_calls = m.tool_calls.slice(0, 4).map((t) => ({
                    id: String(t.id), type: 'function',
                    function: { name: String(t.function?.name), arguments: String(t.function?.arguments ?? '{}').slice(0, 500) },
                }));
            }
            hasil.push(pesan);
        } else if (m?.role === 'tool' && typeof m.tool_call_id === 'string') {
            hasil.push({ role: 'tool', tool_call_id: m.tool_call_id, content: String(m.content ?? '').slice(0, 4000) });
        } else {
            return null;
        }
    }
    return hasil;
}

export async function POST(req) {
    const llm = penyedia();
    if (!llm) return Response.json({ error: 'Asisten belum diatur (API key kosong).' }, { status: 503 });

    let body;
    try { body = await req.json(); } catch { return Response.json({ error: 'Format salah.' }, { status: 400 }); }
    const messages = bersihkan(body?.messages);
    if (!messages?.length) return Response.json({ error: 'Format salah.' }, { status: 400 });
    if (messages.filter((m) => m.role === 'user').length > MAKS_PESAN_USER) {
        return Response.json({ error: 'Batas pesan tercapai.' }, { status: 429 });
    }

    try {
        const data = await dataToko();
        const res = await fetch(llm.url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${llm.key}` },
            body: JSON.stringify({
                model: llm.model,
                messages: [{ role: 'system', content: promptSistem(data) }, ...messages],
                tools: alat,
                temperature: 0.3,
                max_tokens: 400,
            }),
            signal: AbortSignal.timeout(20000),
        });
        if (!res.ok) throw new Error(`LLM ${res.status}`);
        const hasil = await res.json();
        const pesan = hasil.choices?.[0]?.message;
        if (!pesan) throw new Error('Jawaban LLM kosong');
        return Response.json({
            message: {
                role: 'assistant',
                content: pesan.content ?? null,
                tool_calls: pesan.tool_calls?.length ? pesan.tool_calls : undefined,
            },
        });
    } catch (e) {
        console.error('[chat]', e.message);
        return Response.json({ error: 'Asisten sedang tidak bisa menjawab.' }, { status: 502 });
    }
}
