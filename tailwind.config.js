import defaultTheme from 'tailwindcss/defaultTheme'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        title: ['"Bebas Neue"', ...defaultTheme.fontFamily.sans],
        sans: ['"Baseline Ellipsis"', ...defaultTheme.fontFamily.sans],
      },
      colors: {
        brand: '#12b76a',
      },
      backgroundImage: {
        'menu-shade': 'linear-gradient(to right, rgb(9 9 11), rgb(9 9 11 / 0.96) 35%, rgb(9 9 11 / 0.7) 65%, rgb(9 9 11 / 0))',
        'backdrop-shade':
          'linear-gradient(to top, rgb(9 9 11), rgb(9 9 11 / 0.4), rgb(9 9 11 / 0)), linear-gradient(to right, rgb(9 9 11), rgb(9 9 11 / 0.8), rgb(9 9 11 / 0))',
      },
      keyframes: {
        ring: { to: { strokeDashoffset: '0' } },
        'slide-across': { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(300%)' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '0.6' } },
        appear: { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-in': { from: { opacity: '0', transform: 'translateX(3rem)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        blink: { '0%, 45%': { opacity: '1' }, '55%, 100%': { opacity: '0' } },
        hero: { from: { opacity: '0', transform: 'translateY(0.75rem)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        rise: { from: { opacity: '0', transform: 'translateY(1.5rem)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        ring: 'ring 10s linear forwards',
        'slide-across': 'slide-across 1.4s ease-in-out infinite',
        'fade-in': 'fade-in 400ms ease-out',
        appear: 'appear 250ms ease-out',
        'slide-in': 'slide-in 300ms cubic-bezier(0.22, 1, 0.36, 1)',
        blink: 'blink 1s step-end infinite',
        hero: 'hero 400ms ease-out both',
        rise: 'rise 350ms cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
}
