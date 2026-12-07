import ChatAsisten from '@/components/ChatAsisten';
import Footer from '@/components/Footer';
import GerakGulir from '@/components/GerakGulir';
import Intro from '@/components/Intro';
import Navbar from '@/components/Navbar';
import ScrollHalus from '@/components/ScrollHalus';
import ModalBooking from '@/components/jadwal/ModalBooking';

export default function SitusLayout({ children }) {
    return (
        <>
            <Intro />
            <a href="#konten" className="lewati">Langsung ke isi</a>
            <Navbar />
            <main id="konten" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
            <Footer />
            <ModalBooking />
            <ChatAsisten />
            <ScrollHalus />
            <GerakGulir />
        </>
    );
}
