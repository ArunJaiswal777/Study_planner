/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2E6F40',
          dark: '#245832',
          light: '#E9F2EC',
        },
        secondary: {
          DEFAULT: '#FCFBF7',
          dark: '#F3F0E6',
        },
        accent: {
          DEFAULT: '#1C2E24',
          light: '#2A4435',
          muted: '#53685B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
