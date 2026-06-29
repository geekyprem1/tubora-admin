import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#E53935', dark: '#C62828', soft: '#FDECEA' },
      },
    },
  },
  plugins: [],
};

export default config;
