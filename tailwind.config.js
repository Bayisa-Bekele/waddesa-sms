/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#EDF3EE',
          100: '#D4E2D6',
          200: '#A9C5AD',
          300: '#7EA884',
          400: '#538B5B',
          500: '#2C5F42',
          600: '#234C35',
          700: '#1A3927',
          800: '#11261A',
          900: '#08130D',
        },
        gold: {
          50: '#FDF8EE',
          100: '#F9EDD0',
          200: '#F3DB9F',
          300: '#EDC96E',
          400: '#E7B73D',
          500: '#C99A3D',
          600: '#A17B2F',
          700: '#795C22',
          800: '#503D15',
          900: '#281E09',
        },
        terracotta: {
          50: '#FDF3F0',
          100: '#F9E0D9',
          200: '#F3C1B3',
          300: '#EDA28D',
          400: '#E78367',
          500: '#B6452C',
          600: '#913723',
          700: '#6D291A',
          800: '#481B11',
          900: '#240E08',
        },
        sage: '#E8EDE6',
        graphite: '#6B6B68',
        ink: '#2A2A28',
        paper: '#F7F5F0',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'lift': '0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)',
      },
    },
  },
  plugins: [],
}