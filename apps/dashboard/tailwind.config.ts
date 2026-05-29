import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0A0A0A', 2: '#1F1F1F' },
        muted: { DEFAULT: '#6B7280', 2: '#9CA3AF' },
        line: { DEFAULT: '#ECECEE', 2: '#F2F2F4' },
        bg: { DEFAULT: '#FFFFFF', 2: '#FAFAFB', 3: '#F5F5F7' },
        accent: { DEFAULT: '#0F8C4A', soft: '#E7F5EC', ink: '#0B6938' },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
