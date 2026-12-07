@php
    // url('/') dipakai agar menu tetap berfungsi dari halaman pembayaran.
    $beranda = url('/');
    $menu = [
        '#home' => 'Home',
        '#jadwal' => 'Jadwal Booking',
        '#about' => 'Tentang Kami',
        '#harga' => 'Pricelist',
        '#scan' => 'Cek Gaya',
        '#galeri' => 'Galeri',
        '#contact' => 'Kontak Kami',
    ];
@endphp

{{-- #home dipasang di luar header sticky supaya link Home selalu kembali ke atas. --}}
<div id="home" aria-hidden="true"></div>

<header class="sticky top-0 z-40 border-b border-line bg-ink"
        x-data="{ buka: false }"
        @keydown.escape.window="if (buka) { buka = false; $refs.tombol.focus() }"
        @resize.window="if (window.innerWidth >= 1280) buka = false">
    <div class="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-5 xl:px-10">
        <a href="{{ $beranda }}#home" class="judul inline-flex min-h-11 min-w-11 items-center text-4xl" aria-label="Cuz, ke beranda">Cuz</a>

        <nav class="hidden xl:block" aria-label="Menu utama">
            <ul class="flex gap-7">
                @foreach ($menu as $anchor => $nama)
                    <li><a href="{{ $beranda.$anchor }}" class="inline-flex min-h-11 min-w-11 items-center justify-center text-sm font-medium text-mute hover:text-brass">{{ $nama }}</a></li>
                @endforeach
            </ul>
        </nav>

        <div class="flex items-center gap-2">
            <a href="{{ $beranda }}#jadwal" class="btn">Booking Sekarang</a>
            <button type="button" x-ref="tombol" class="inline-flex h-11 w-11 items-center justify-center xl:hidden"
                    aria-label="Buka menu" aria-expanded="false" aria-controls="menu-hp"
                    :aria-label="buka ? 'Tutup menu' : 'Buka menu'" :aria-expanded="buka.toString()"
                    @click="buka = !buka">
                <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                    <path x-show="!buka" d="M3 8h18M3 16h18" />
                    <path x-cloak x-show="buka" d="M5 5l14 14M19 5L5 19" />
                </svg>
            </button>
        </div>
    </div>

    <nav id="menu-hp" x-cloak x-show="buka" aria-label="Menu HP"
         class="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-line bg-ink px-5 xl:hidden">
        <ul class="divide-y divide-line">
            @foreach ($menu as $anchor => $nama)
                <li><a href="{{ $beranda.$anchor }}" @click="buka = false" class="judul flex min-h-14 items-center text-2xl hover:text-brass">{{ $nama }}</a></li>
            @endforeach
        </ul>
    </nav>
</header>
