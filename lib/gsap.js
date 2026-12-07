// Semua komponen mengimpor GSAP dari sini supaya plugin hanya didaftarkan sekali.
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin);
gsap.defaults({ duration: 0.6, ease: 'power3.out' });

const MOTION_OK = '(prefers-reduced-motion: no-preference)';

export { gsap, useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin, MOTION_OK };
