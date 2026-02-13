/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/widget/**/*.{ts,tsx}'],
  prefix: 'cw-',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
