/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#8B1A1A', dark: '#5C0F0F', mid: '#A52020', light: '#F0E9E9' },
        forest: '#4A1C1C',
        cream: '#F8F6F5',
        warm: '#F0E9E9',
        gold: '#C8A84B',
      },
      fontFamily: { sans: ['Inter', 'sans-serif'], serif: ['Playfair Display', 'serif'] },
    },
  },
  plugins: [],
}
