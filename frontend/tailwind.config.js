import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cream: '#EBECE0',
        ink: '#131313',
        inkMuted: '#5C5A50',
        panelBlack: '#131313',
        vermilion: '#F5350A',
        orange: '#F8A114',
        purple: '#7D33D4',
        rust: '#99562B',
        pink: '#E091B0',
        slate: '#92A6AD',
      },
      fontFamily: {
        display: ['Archivo Black', 'system-ui', 'sans-serif'],
        sans: ['Inter Tight', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [typography],
}
