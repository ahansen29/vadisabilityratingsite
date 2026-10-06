// Mountain round for the test-site Logo page: the Summit Flag idea (#25 of the 50), simplified.
import type { Concept } from './LogoConcepts';

export const MOUNTAIN: Concept[] = [
  { key: 'M1', name: "Peak + Pennant", idea: "One steep peak, one flag on top. Navy mountain, red pennant.", note: "My pick. Simplest version of your favorite: one peak, one flag, two colours. Reads clearly at 16px.", paths: [["M4.5 37.5 L20 10.65 L35.5 37.5Z", "#2C5299"], ["M18.7 2.5 L21.3 2.5 L21.3 11.65 L18.7 11.65Z", "#2C5299"], ["M21.3 2.5 L32.5 6.7 L21.3 10.9Z", "#B22234"]] },
  { key: 'M2', name: "One Colour", idea: "The same shape in a single navy: stamp, embroidery, favicon.", note: "M1 in one colour, for stamps, embroidery, and single-colour print. Shown so you can see the shape holds up alone.", paths: [["M4.5 37.5 L20 10.65 L35.5 37.5ZM18.7 2.5 L21.3 2.5 L21.3 11.65 L18.7 11.65ZM21.3 2.5 L32.5 6.7 L21.3 10.9Z", "#2C5299"]] },
  { key: 'M3', name: "Two Peaks + Flag", idea: "A lighter back peak behind the main one, flag on the tallest.", note: "Closest to the original, minus the snowcap and the extra detail. A little more depth, a little busier when small.", paths: [["M18.5 37.5 L29 19.31 L39.5 37.5Z", "#3D6CC2"], ["M1 37.5 L16.5 10.65 L32 37.5Z", "#2C5299"], ["M15.2 2.5 L17.8 2.5 L17.8 11.65 L15.2 11.65Z", "#2C5299"], ["M17.8 2.5 L29 6.7 L17.8 10.9Z", "#B22234"]] },
  { key: 'M5', name: "Star Cut", idea: "A solid peak with a star cut out near the summit.", note: "Boldest at tiny sizes. Risk: a star in a triangle can read like a warning sign or a military unit patch.", paths: [["M0.5 37.5 L20 3.73 L39.5 37.5ZM18.29 22.25 L12.77 22.25 L17.24 25.5 L15.53 30.75 L20 27.5 L24.47 30.75 L22.76 25.5 L27.23 22.25 L21.71 22.25 L20 17Z", "#2C5299"]] },
];
