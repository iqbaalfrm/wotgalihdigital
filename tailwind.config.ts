import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ocean: {
          dark: '#123d2e',
          mid: '#257256',
          light: '#369371',
          soft: '#e7f3ef',
        },
        sand: {
          DEFAULT: '#F5EDD8',
          light: '#FAF5EA',
          dark: '#E2D5B5',
        },
        ochre: {
          DEFAULT: '#7A4E1A',
          hover: '#623E14',
          light: '#F8F0E3',
          bright: '#E3A85C',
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
        /* === Palet Desa wotgalih (referensi visual) === */
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        navy: {
          800: '#0f172a',
          900: '#090d16',
        },
        neg: {
          primary: '#4aab89',
          'primary-hover': '#3c9777',
          'primary-dark': '#32765e',
          'primary-darker': '#1a694e',
          'primary-deep': '#104030',
          'primary-midnight': '#0b2f23',
          'primary-light': '#7bc6ac',
          'primary-bright': '#4bd5a5',
          'primary-sky': '#92e5c8',
          tint: '#eff9f6',
          'tint-2': '#def2eb',
          surface: '#ffffff',
          'surface-alt': '#f4f9f7',
          'surface-soft': '#f9fdfc',
          ink: '#133529',
          'ink-secondary': '#3f6055',
          'ink-muted': '#67877c',
          'hero-bg': '#102e24',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      fontFamily: {
        serif: ['var(--font-fraunces)', 'Georgia', 'serif'],
        sans: [
          'Quicksand Variable',
          'Quicksand',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        num: ['Sen', 'Quicksand Variable', 'sans-serif'],
        mono: ['Sen', 'Quicksand Variable', 'monospace'],
        admin: [
          '"Plus Jakarta Sans"',
          'Inter',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
        ],
      },
      boxShadow: {
        coastal: '0 10px 30px -10px rgba(18, 61, 46, 0.12)',
        dermaga: '0 4px 20px 0 rgba(18, 61, 46, 0.08)',
        'neg-sm': '0 4px 16px rgba(16, 64, 48, 0.05)',
        'neg-md': '0 14px 36px rgba(16, 64, 48, 0.09)',
        'neg-lg': '0 24px 56px rgba(16, 64, 48, 0.14)',
      },
      borderRadius: {
        neg: '16px',
        'neg-sm': '10px',
        'neg-lg': '22px',
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      maxWidth: {
        container: '1292px',
      },
      transitionTimingFunction: {
        neg: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        wave: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-3px)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 300ms ease-out both',
        wave: 'wave 3s ease-in-out infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
