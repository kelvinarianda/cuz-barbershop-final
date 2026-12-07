// Foto asli kalau ada, kalau belum kotak berisi keterangan foto yang dibutuhkan.
export default function Foto({ src, alt, isi, className = '' }) {
    if (src) {
        // eslint-disable-next-line @next/next/no-img-element -- domain foto dari backend belum diketahui
        return <img src={src} alt={alt} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
    }
    return (
        <span className={`flex h-full w-full items-center justify-center bg-ink-2 p-3 text-center text-xs font-bold leading-relaxed text-mute ${className}`}>
            {isi}
        </span>
    );
}
