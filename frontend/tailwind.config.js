/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Brand palette
        navy: {
          DEFAULT: '#0F172A',
          50: '#f1f5f9',
          100: '#e2e8f0',
          200: '#cbd5e1',
          300: '#94a3b8',
          400: '#64748b',
          500: '#475569',
          600: '#334155',
          700: '#1e293b',
          800: '#162033',
          900: '#0F172A',
          950: '#0a0f1d',
        },
        gold: {
          DEFAULT: '#D4AF37',
          50: '#fbf7e9',
          100: '#f6edc8',
          400: '#e0c45f',
          500: '#D4AF37',
          600: '#b8932a',
          700: '#92741f',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxe: '0 10px 40px -10px rgba(15, 23, 42, 0.25)',
        gold: '0 8px 30px -8px rgba(212, 175, 55, 0.45)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
      },
    },
  },
  plugins: [],
};
