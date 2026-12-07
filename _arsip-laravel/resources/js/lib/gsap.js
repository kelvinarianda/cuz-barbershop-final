// Semua section mengimpor GSAP dari sini supaya plugin hanya didaftarkan sekali.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);
gsap.defaults({ duration: 0.6, ease: 'power3.out' });

// Bungkus setiap animasi: motion.add(MOTION_OK, () => { ... })
// Pada reduced motion, animasi tidak dijalankan dan konten langsung tampil.
const MOTION_OK = '(prefers-reduced-motion: no-preference)';
const motion = gsap.matchMedia();

export { gsap, ScrollTrigger, SplitText, DrawSVGPlugin, motion, MOTION_OK };
