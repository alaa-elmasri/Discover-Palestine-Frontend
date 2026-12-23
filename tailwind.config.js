/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],

  theme: {
    extend: {
      colors: {
        // Main Palestinian colors
        'palestine-primary': '#123D2B',
        'palestine-secondary': '#176B45',
        'palestine-accent': '#B64B45',

        // Supporting colors
        'palestine-dark': '#26352D',
        'palestine-beige': '#F8F7F2',
        'palestine-gray': '#6B756F',

        // Heritage colors
        'palestine-gold': '#D5B77A',
        'palestine-gold-light': '#E8D5A8',
        'palestine-surface': '#FFFFFF',
      },

      fontFamily: {
        cairo: ['Cairo', 'sans-serif'],
      },

      boxShadow: {
        palestine: '0 8px 25px rgba(18, 61, 43, 0.07)',
      },

      borderRadius: {
        card: '1rem',
      },
    },
  },

  plugins: [],
}
