import Bingkai from './Bingkai';
import JudulSection from './JudulSection';
import Penghitung from './Penghitung';

export default function TentangKami({ foto, lampu, alat, utama }) {
    return (
        <section id="about" aria-labelledby="judul-about" className="overflow-hidden">
            <div className="mx-auto max-w-[1200px] px-5 py-16 lg:py-24">
                <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center">
                    <div>
                        <JudulSection utama={utama} id="judul-about" label={utama ? 'Tentang kami' : '03 · Tentang kami'}>Duduk santai, pulang rapi.</JudulSection>
                        <p className="mt-6 max-w-xl leading-relaxed text-mute lg:text-lg">Cuz hadir sebagai tempat cukur di Padang untuk potong rambut, cukur jenggot, sampai perawatan lengkap dengan pijat dan handuk hangat.</p>
                        <p className="mt-4 max-w-xl leading-relaxed text-mute lg:text-lg">Kamu bisa memilih capster, melihat jam kosong, dan membayar dari HP sebelum datang. Masih bingung mau potong apa? Cek dulu gaya yang cocok dengan wajahmu, lalu tinggal duduk di jam yang sudah kamu pilih.</p>
                    </div>
                    <div data-muncul="putar" className="relative mx-auto h-[25rem] w-full max-w-[22rem]">
                        <Bingkai foto={foto} bentuk="busur" ambang={-10} className="absolute left-0 top-0 h-72 w-48" />
                        <Bingkai foto={lampu} bentuk="lengkung" ambang={12} className="absolute bottom-0 right-0 h-56 w-44" />
                        <Bingkai foto={alat} bentuk="oval" ambang={-8} className="absolute right-4 top-6 h-28 w-28" />
                    </div>
                </div>
                <div className="mt-16"><Penghitung /></div>
            </div>
        </section>
    );
}
