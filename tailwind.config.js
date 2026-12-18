/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Shippori Mincho B1: brush-cut Japanese serif, carries Latin + kana.
        mincho: ['"Shippori Mincho B1"', '"Hiragino Mincho ProN"', 'Georgia', 'serif'],
        // Zen Kaku Gothic New: clean Japanese gothic for running text.
        kaku: ['"Zen Kaku Gothic New"', '"Hiragino Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Ink, steel, blood, bone: cold ground, two accents, nothing warm.
        sumi: { DEFAULT: '#0d0f12', deep: '#06070a', soft: '#14181e', veil: '#272d36' },
        hagane: { DEFAULT: '#7fb3d1', pale: '#aed5ea', deep: '#44718f' },
        chi: { DEFAULT: '#a8201f', bright: '#c93229', pale: '#d9604f', deep: '#6f1514' },
        ai: { DEFAULT: '#1b2c45', deep: '#0f1a2a' },
        kinu: { DEFAULT: '#e6e2da', dim: '#b2ada2', mute: '#928f86' },
      },
      maxWidth: {
        measure: '34rem',
      },
    },
  },
  plugins: [],
};
