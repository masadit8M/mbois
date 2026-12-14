/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        purple: {
          50: '#f3e8ff',
          100: '#e9d5ff',
          200: '#d8b4fe',
          600: '#7c3aed',
          700: '#6414c7',
          800: '#520eb0',
          900: '#3b0764',
          950: '#1e1b4b',
        },
        pink: {
          50: '#fdf2f8',
          100: '#fce7f3',
          500: '#ec4899',
          600: '#db2777',
        }
      },
      fontFamily: {
        sans: ['Nunito', 'Inter', 'sans-serif'],
        heading: ['Nunito', 'Outfit', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
