/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  safelist: [
    'badge-gold', 'badge-navy', 'badge-sage', 'badge-ember',
    'btn-primary', 'btn-secondary', 'btn-outline', 'btn-ghost', 'btn-danger',
    'bg-gold-500', 'bg-navy-500', 'bg-sage-500', 'bg-ember-500',
    'border-gold-500', 'border-navy-500', 'border-sage-500', 'border-ember-500',
    'text-gold-500', 'text-navy-500', 'text-sage-500', 'text-ember-500',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#829ab1',
          500: '#0A2342', // Brand Primary
          600: '#081c35',
          700: '#061528',
          800: '#040e1a',
          900: '#02070d',
        },
        gold: {
          50: '#fcfaf5',
          100: '#f8f4eb',
          200: '#f0e6cd',
          300: '#e7d8af',
          400: '#dfca91',
          500: '#C9A84C', // Brand Accent
          600: '#b59744',
          700: '#8d7635',
          800: '#655426',
          900: '#3c3217',
        },
        parchment: {
          50: '#fdfdfc',
          100: '#fcfbf8',
          200: '#FAF8F3', // Light bg
          300: '#F8F6F1', // Light bg alternate
          400: '#e0dfd9',
          500: '#c6c5c1',
        },
        midnight: {
          100: '#3d4855',
          200: '#253140',
          300: '#1a2636',
          400: '#15202e',
          500: '#0D1B2A', // Dark bg
        },
        sage: {
          50: '#f3f7f5',
          100: '#e1ede7',
          200: '#c4dbcf',
          300: '#a6c9b6',
          400: '#89b69e',
          500: '#2D6A4F', // Success
          600: '#285f47',
          700: '#204a37',
          800: '#163527',
          900: '#0b1b14',
        },
        ember: {
          50: '#fdf4f2',
          100: '#fae4e0',
          200: '#f4c3ba',
          300: '#eda293',
          400: '#e7826d',
          500: '#E76F51', // Warning/Danger
          600: '#d06449',
          700: '#a24e39',
          800: '#743829',
          900: '#452118',
        }
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"Source Sans 3"', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 24px -4px rgba(10, 35, 66, 0.06)',
        'card-hover': '0 12px 32px -4px rgba(10, 35, 66, 0.12)',
        'gold': '0 4px 20px -2px rgba(201, 168, 76, 0.4)',
        'navy': '0 4px 20px -2px rgba(10, 35, 66, 0.4)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.5s ease-out forwards',
        'slide-in-left': 'slideInLeft 0.5s ease-out forwards',
        'slide-in-right': 'slideInRight 0.5s ease-out forwards',
        'pulse-gold': 'pulseGold 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%': { opacity: '0', transform: 'translateX(-30px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(30px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseGold: {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 0 0 rgba(201, 168, 76, 0.4)' },
          '50%': { opacity: '.8', boxShadow: '0 0 0 10px rgba(201, 168, 76, 0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        }
      }
    },
  },
  plugins: [],
}
