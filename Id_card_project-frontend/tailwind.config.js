/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        navy: { 900: '#0F1F3D', 800: '#1a2f52', 700: '#243d6b', 600: '#2e4d87' },
        gold: { 500: '#C9A84C', 400: '#d4b96a', 300: '#e2ce94' },
        ivory: '#F8F5EE',
      },
    },
  },
  plugins: [],
}
