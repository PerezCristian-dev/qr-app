import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0A0A0A',
          2: '#1F1F1F',
        },
        muted: {
          DEFAULT: '#6B7280',
          2: '#9CA3AF',
        },
        line: {
          DEFAULT: '#ECECEE',
          2: '#F2F2F4',
        },
        bg: {
          DEFAULT: '#FFFFFF',
          2: '#FAFAFB',
          3: '#F5F5F7',
        },
        accent: {
          DEFAULT: '#0F8C4A',
          soft: '#E7F5EC',
          ink: '#0B6938',
        },
        warn: {
          DEFAULT: '#B45309',
          soft: '#FEF3C7',
        },
        danger: '#B91C1C',
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'Inter',
          '"SF Pro Text"',
          '"Segoe UI"',
          'Roboto',
          'system-ui',
          'sans-serif',
        ],
        display: [
          '"SF Pro Display"',
          '-apple-system',
          'BlinkMacSystemFont',
          'Inter',
          'system-ui',
          'sans-serif',
        ],
      },
      borderRadius: {
        DEFAULT: '14px',
        sm: '10px',
        lg: '22px',
      },
      animation: {
        'pulse-dot': 'pulse-dot 1.4s ease-in-out infinite',
        'fade-in': 'fade-in 0.25s ease-out',
        ring: 'ring 1.5s ease-in-out infinite',
      },
      keyframes: {
        'pulse-dot': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.5', transform: 'scale(1.4)' },
        },
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        ring: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(15,140,74,0.4)' },
          '50%': { boxShadow: '0 0 0 6px rgba(15,140,74,0)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
