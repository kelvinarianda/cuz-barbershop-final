/** @type {import('tailwindcss').Config} */
export default {
    content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}', './lib/**/*.js'],
    theme: {
        extend: {
            colors: {
                ink: { DEFAULT: '#121110', 2: '#1B1917' },
                line: { DEFAULT: '#2A2724', 2: '#3A3631' },
                cream: '#EDE6DA',
                mute: '#B9B0A3',
                dim: '#8C8378',
                brass: '#E3B36B',
                // Panel terang admin dan pelanggan
                kertas: '#F6F2EA',
                garis: '#D8D0C3',
                redup: '#5C564E',
                emas: '#7A5A1E',
                // Warna status, hanya di panel
                hijau: { DEFAULT: '#2F6B4F', muda: '#E3F0E8' },
                biru: { DEFAULT: '#2F5D7C', muda: '#E1ECF4' },
                merah: { DEFAULT: '#A33A2C', muda: '#F8E5E1' },
                kuning: { muda: '#FBEBD0' },
            },
            fontFamily: {
                display: ['"Big Shoulders Display"', 'Impact', 'sans-serif'],
                sans: ['Manrope', 'system-ui', 'sans-serif'],
            },
            lineHeight: { display: '0.9' },
            letterSpacing: { label: '0.18em' },
            borderRadius: { DEFAULT: '14px' },
        },
    },
    plugins: [],
};
