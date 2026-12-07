{{-- Ganti placeholder setelah data dari pemilik ada. Nomor WA nanti dijadikan link wa.me. --}}
<footer id="contact" class="bg-brass text-ink">
    <div class="mx-auto max-w-[1440px] px-5 py-14 xl:px-10 xl:py-20">
        <h2 class="judul max-w-4xl text-6xl leading-display md:text-8xl md:leading-display xl:text-9xl xl:leading-display">Sampai ketemu di kursi.</h2>

        <dl class="mt-12 grid gap-x-8 border-b border-ink sm:grid-cols-2 xl:mt-20 xl:grid-cols-4">
            @foreach ([
                'Alamat' => '[ALAMAT]',
                'Jam buka' => '[JAM BUKA]',
                'WA booking' => '[NOMOR WA BOOKING]',
                'WA kritik & saran' => '[NOMOR WA KRITIK & SARAN]',
            ] as $nama => $isi)
                <div class="border-t border-ink py-5">
                    <dt class="label">{{ $nama }}</dt>
                    <dd class="mt-2 font-medium">{{ $isi }}</dd>
                </div>
            @endforeach
        </dl>

        <p class="mt-5 text-sm font-medium">&copy; {{ date('Y') }} Cuz Barbershop, Padang</p>
    </div>
</footer>
