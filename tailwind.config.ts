import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ocean: {
          dark: '#0F3540',
          mid: '#1F6F78',
          light: '#2E8F9B',
          soft: '#E6F2F4',
        },
        sand: {
          DEFAULT: '#F5EDD8',
          light: '#FAF5EA',
          dark: '#E2D5B5',
        },
        ochre: {
          DEFAULT: '#C98A3B',
          hover: '#B0752E',
          light: '#F8F0E3',
        },
        coral: {
          DEFAULT: '#B8503A',
          hover: '#9E3E2A',
          soft: '#FDF2F0',
        },
        sea: {
          green: '#3F7D58',
          light: '#EAF3ED',
        },
      },
      fontFamily: {
        serif: ['var(--font-fraunces)', 'Georgia', 'serif'],
        sans: ['var(--font-plus-jakarta)', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'monospace'],
      },
      boxShadow: {
        coastal: '0 10px 30px -10px rgba(15, 53, 64, 0.12)',
        dermaga: '0 4px 20px 0 rgba(15, 53, 64, 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
