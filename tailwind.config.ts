import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        emerald: {
          brand: '#064E3B',
          deep: '#022C22',
          mid: '#0A5E48',
          soft: '#ECF3EF',
        },
        gold: {
          DEFAULT: '#D4AF37',
          metallic: '#D4AF37',
          champagne: '#E8D5A3',
          muted: '#B8942B',
          pale: '#F5EBD0',
        },
        ivory: '#FFFDF7',
        cream: '#F9F5EB',
        ink: '#12201B',
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'var(--font-tamil)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'var(--font-tamil)', 'system-ui', 'sans-serif'],
        tamil: ['var(--font-tamil)', 'var(--font-cormorant)', 'Georgia', 'serif'],
      },
      letterSpacing: {
        editorial: '0.18em',
        luxury: '0.24em',
      },
      boxShadow: {
        luxury: '0 24px 60px -20px rgba(2, 44, 34, 0.16)',
        gold: '0 12px 32px -12px rgba(212, 175, 55, 0.35)',
        card: '0 10px 30px -15px rgba(2, 44, 34, 0.1)',
      },
      backgroundImage: {
        'emerald-gradient': 'linear-gradient(135deg, #064E3B 0%, #022C22 100%)',
        'gold-gradient': 'linear-gradient(135deg, #E8D5A3 0%, #D4AF37 50%, #B8942B 100%)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        shimmer: 'shimmer 2.8s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
