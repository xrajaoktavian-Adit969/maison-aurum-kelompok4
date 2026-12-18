import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0a0a0a', 900: '#0d0c0b', 800: '#14120f', 700: '#1c1914', 600: '#2a251c' },
        gold: { 200: '#f0e2bd', 300: '#e6cf9a', 400: '#d4b270', 500: '#c9a45c', 600: '#a98543', 700: '#86672f' },
        cream: { DEFAULT: '#f5efe2', 100: '#faf6ec', 200: '#efe6d2', 300: '#e2d5b8' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(28px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-14px)' } },
        shine: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        glow: { '0%,100%': { opacity: '0.55' }, '50%': { opacity: '0.95' } },
      },
      animation: {
        'fade-up': 'fadeUp 0.9s cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fadeIn 1.2s ease both',
        float: 'float 7s ease-in-out infinite',
        shine: 'shine 6s linear infinite',
        marquee: 'marquee 30s linear infinite',
        glow: 'glow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
export default config;
