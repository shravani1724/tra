/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#F5EFE1',
          100: '#EFE6D2',
          200: '#E5D8BC',
          300: '#D6C39B'
        },
        emerald: {
          700: '#165E46',
          800: '#114A37',
          900: '#0C3B2C',
          950: '#07271D'
        },
        gold: {
          200: '#F2E2B6',
          300: '#E4C77B',
          400: '#D4AF37',
          500: '#B8922E',
          600: '#9A761F'
        },
        charcoal: {
          600: '#57524C',
          700: '#3D3934',
          800: '#272320',
          900: '#181512'
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        boutique: '0 14px 40px -15px rgba(12, 59, 44, 0.14)',
        gold: '0 10px 30px -10px rgba(212, 175, 55, 0.35)'
      }
    }
  },
  plugins: []
};
