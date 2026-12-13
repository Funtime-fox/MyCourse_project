/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-light': '#F3FAFA',
        'brand-pale': '#B7E2E4',
        'brand-main': '#85CED1',
        'brand-dark': '#031616',
      }
    },
  },
  plugins: [],
}