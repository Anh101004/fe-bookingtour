/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy:  { DEFAULT: '#0B1C3D', light: '#152847' },
        teal:  { DEFAULT: '#0E7C6E', light: '#14A090' },
        gold:  { DEFAULT: '#C9963A', light: '#E8B455' },
        cream: '#F7F4EE',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body:    ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}