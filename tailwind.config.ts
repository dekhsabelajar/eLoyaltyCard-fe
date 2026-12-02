import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        navy: '#1F2A44',
        'deep-navy': '#121826',
        beige: '#E8DCC8',
        'off-white': '#F7F4EF',
        gold: '#C6A75E',
      },
    },
  },
  plugins: [],
};

export default config;
