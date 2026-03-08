/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        samsung: {
          blue: '#0b6ef0',
          dark: '#142d44',
          bg: '#f2f5fa',
          card: 'rgba(255, 255, 255, 0.85)',
        },
      },
      borderRadius: {
        'samsung': '42px',
      }
    },
  },
  plugins: [],
}