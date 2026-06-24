/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dae6ff',
          200: '#bdd1ff',
          300: '#8fb1ff',
          400: '#5b87ff',
          500: '#3760fc',
          600: '#1f3ff1',
          700: '#192fd1',
          800: '#1b2ba8',
          900: '#1c2b85',
        },
      },
      boxShadow: {
        sheet: '0 -10px 30px -10px rgba(0,0,0,0.25)',
        fab: '0 10px 25px -5px rgba(31,63,241,0.45)',
      },
      animation: {
        'slide-up': 'slideUp 280ms cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in': 'fadeIn 200ms ease-out',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
}
