/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#EAF0F8',
          100: '#C7D6E9',
          200: '#9BB4D4',
          300: '#6F92BF',
          400: '#4370AA',
          500: '#173B63',
          600: '#14355A',
          700: '#112C4D',
          800: '#0E2440',
          900: '#0A1A30',
        },
        accent: {
          50: '#E6F7F0',
          100: '#C2EBD9',
          200: '#8FDDBB',
          300: '#5CCF9D',
          400: '#34C282',
          500: '#16A36A',
          600: '#13925E',
          700: '#10784D',
          800: '#0C5E3C',
          900: '#08442B',
        },
        ink: {
          50: '#F7F9FC',
          100: '#EEF2F8',
          200: '#DDE5F0',
          300: '#C2CFE0',
          400: '#7E8DA3',
          500: '#4A5A72',
          600: '#33445C',
          700: '#202B3C',
          800: '#161F2D',
          900: '#0C121B',
        },
        success: '#16A36A',
        warning: '#E0A500',
        error: '#D64545',
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Manrope', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(16, 24, 40, 0.06), 0 1px 2px -1px rgba(16, 24, 40, 0.04)',
        'card-hover': '0 8px 24px -6px rgba(16, 24, 40, 0.12), 0 2px 6px -2px rgba(16, 24, 40, 0.08)',
        'soft': '0 2px 8px -2px rgba(16, 24, 40, 0.08)',
      },
      borderRadius: {
        'xl2': '1.25rem',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-down': {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'shimmer': {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out',
        'scale-in': 'scale-in 0.25s ease-out',
        'slide-down': 'slide-down 0.3s ease-out',
        'shimmer': 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};
