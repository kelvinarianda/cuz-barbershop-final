<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'Cuz — Barbershop Padang')</title>
    <meta name="description" content="@yield('description', 'Booking potong rambut di Cuz, barbershop di Padang.')">
    <meta name="theme-color" content="#121110">

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@800;900&family=Manrope:wght@400;500;700&display=swap">

    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @stack('head')
</head>
<body class="flex min-h-screen flex-col">
    <a href="#konten" class="lewati">Langsung ke isi</a>

    @include('partials.navbar')

    <main id="konten" tabindex="-1" class="flex-1 focus:outline-none">
        @yield('content')
    </main>

    @include('partials.footer')

    @stack('scripts')
</body>
</html>
