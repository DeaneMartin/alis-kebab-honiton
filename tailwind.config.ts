import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // Warm fire-red primary
        brand: {
          50:  '#fef2f2',
          100: '#ffe1e1',
          200: '#ffc8c8',
          300: '#ffa3a3',
          400: '#ff6b6b',
          500: '#DC2626',
          600: '#c81e1e',
          700: '#a81818',
          800: '#8b1a1a',
          900: '#731c1c',
          950: '#3f0a0a',
        },
        // Saffron / golden accent — a step beyond plain amber
        saffron: {
          50:  '#fff8eb',
          100: '#feeac6',
          200: '#fdd28a',
          300: '#fbb44f',
          400: '#f99a2c',
          500: '#E8810E',
          600: '#c66608',
          700: '#9c4a09',
          800: '#7c3a0e',
          900: '#67310f',
          950: '#3a1804',
        },
        amber: {
          50:  '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#D97706',
          600: '#c56a02',
          700: '#a35100',
          800: '#7c3e00',
          900: '#5c2e00',
          950: '#3b1d00',
        },
        warm: {
          dark:     '#0F0E0C',  // near-black with brown undertone
          charcoal: '#1C1917',
          medium:   '#44403C',
          light:    '#78716C',
          mist:     '#A8A29E',
          cream:    '#FAF7F0',
          paper:    '#FFFDF7',
          white:    '#FFFFFF',
        },
      },
      fontFamily: {
        sans:    ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Fraunces', 'Inter', 'system-ui', 'serif'],
      },
      fontSize: {
        '2xs':  ['0.625rem', { lineHeight: '0.875rem' }],
        '7xl':  ['4.5rem',   { lineHeight: '1', letterSpacing: '-0.025em' }],
        '8xl':  ['6rem',     { lineHeight: '1', letterSpacing: '-0.03em' }],
      },
      letterSpacing: {
        'tightest': '-0.04em',
      },
      boxShadow: {
        'glow-brand':   '0 0 60px -10px rgba(220, 38, 38, 0.45)',
        'glow-saffron': '0 0 60px -10px rgba(232, 129, 14, 0.45)',
        'inset-bottom': 'inset 0 -1px 0 rgba(0,0,0,0.05)',
        'soft':         '0 1px 3px rgba(0,0,0,0.04), 0 8px 24px -12px rgba(0,0,0,0.10)',
        'lift':         '0 2px 4px rgba(0,0,0,0.04), 0 16px 40px -16px rgba(0,0,0,0.18)',
      },
      keyframes: {
        'fade-in':      { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'fade-in-up':   { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'slide-in-right': { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'translateX(0)' } },
        'pulse-glow':   { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.6' } },
        'shimmer':      { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        'kenburns':     { '0%': { transform: 'scale(1) translate(0,0)' }, '100%': { transform: 'scale(1.08) translate(-1%,-1%)' } },
        'float':        { '0%, 100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-8px)' } },
        'tick':         { '0%': { transform: 'scale(0)' }, '60%': { transform: 'scale(1.2)' }, '100%': { transform: 'scale(1)' } },
      },
      animation: {
        'fade-in':         'fade-in 0.4s ease-out',
        'fade-in-up':      'fade-in-up 0.5s cubic-bezier(0.22, 0.61, 0.36, 1)',
        'slide-in-right':  'slide-in-right 0.3s cubic-bezier(0.22, 0.61, 0.36, 1)',
        'pulse-glow':      'pulse-glow 2s ease-in-out infinite',
        'shimmer':         'shimmer 2s linear infinite',
        'kenburns':        'kenburns 12s ease-out infinite alternate',
        'float':           'float 4s ease-in-out infinite',
        'tick':            'tick 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      backgroundImage: {
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.5'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
};

export default config;
