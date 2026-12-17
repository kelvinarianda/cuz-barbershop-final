import Script from 'next/script';
import './globals.css';

export const metadata = {
    title: 'Cuz Barbershop Padang',
    description: 'Booking potong rambut di Cuz, barbershop di Padang.',
};

export const viewport = { themeColor: '#121110' };

// Berjalan sebelum halaman digambar supaya intro dan judul tidak berkedip.
const persiapan = `(function(){
var h=document.documentElement;
if(!matchMedia('(prefers-reduced-motion: no-preference)').matches)return;
h.dataset.gerak='';
if(location.pathname!=='/')return;
try{if(sessionStorage.getItem('cuz-intro'))return;sessionStorage.setItem('cuz-intro','1');}catch(e){}
h.dataset.intro='putar';
})()`;

export default function RootLayout({ children }) {
    return (
        <html lang="id" data-scroll-behavior="smooth" suppressHydrationWarning>
            <head>
                {/* next/script: tag <script> biasa di komponen React memicu peringatan di Next.js 16. */}
                <Script id="persiapan" strategy="beforeInteractive">{persiapan}</Script>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    rel="stylesheet"
                    href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@800;900&family=Manrope:wght@400;500;700&display=swap"
                />
            </head>
            <body className="flex min-h-screen flex-col">{children}</body>
        </html>
    );
}
