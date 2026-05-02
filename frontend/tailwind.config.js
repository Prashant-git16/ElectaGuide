/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy:      { DEFAULT: '#0A2342', 50: '#E8EDF4', 100: '#C6D1E3', 200: '#8BA3C7', 300: '#5075AB', 400: '#2A5090', 500: '#0A2342', 600: '#081C35', 700: '#061527', 800: '#040E19', 900: '#02070D' },
        gold:      { DEFAULT: '#C9A84C', 50: '#FBF7EC', 100: '#F5EBD0', 200: '#EBD7A1', 300: '#E0C372', 400: '#D6AF58', 500: '#C9A84C', 600: '#A8893C', 700: '#866B2E', 800: '#644E20', 900: '#433213' },
        parchment: { DEFAULT: '#F8F6F1', 50: '#FFFFFF', 100: '#F8F6F1', 200: '#EDE9DE', 300: '#E2DCCB', 400: '#D7CFB8', 500: '#CCC2A5' },
        midnight:  { DEFAULT: '#0D1B2A', 50: '#E8ECF0', 100: '#C6D0DA', 200: '#8DA1B5', 300: '#547290', 400: '#2A4D6B', 500: '#0D1B2A', 600: '#0A1522', 700: '#070E18', 800: '#04080E', 900: '#010204' },
        sage:      { DEFAULT: '#2D6A4F', 50: '#EAF4EF', 100: '#C9E5D6', 200: '#93CBAD', 300: '#5DB184', 400: '#3B8D65', 500: '#2D6A4F', 600: '#245740', 700: '#1B4430', 800: '#123120', 900: '#091F10' },
        ember:     { DEFAULT: '#E76F51', 50: '#FDF2EF', 100: '#FAE0D9', 200: '#F5C1B4', 300: '#F0A28E', 400: '#EB8368', 500: '#E76F51', 600: '#C05640', 700: '#993E2F', 800: '#72271F', 900: '#4B1010' },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body:    ['"Source Sans 3"', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      animation: {
        'fade-in-up':    'fadeInUp 0.6s ease-out forwards',
        'slide-in-left': 'slideInLeft 0.5s ease-out forwards',
        'slide-in-right':'slideInRight 0.5s ease-out forwards',
        'pulse-gold':    'pulseGold 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer':       'shimmer 2s linear infinite',
        'float':         'float 6s ease-in-out infinite',
        'spin-slow':     'spin 8s linear infinite',
        'gradient':      'gradient 8s ease infinite',
      },
      keyframes: {
        fadeInUp:    { '0%': { opacity: 0, transform: 'translateY(24px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        slideInLeft: { '0%': { opacity: 0, transform: 'translateX(-24px)' }, '100%': { opacity: 1, transform: 'translateX(0)' } },
        slideInRight:{ '0%': { opacity: 0, transform: 'translateX(24px)' }, '100%': { opacity: 1, transform: 'translateX(0)' } },
        pulseGold:   { '0%, 100%': { boxShadow: '0 0 0 0 rgba(201, 168, 76, 0.4)' }, '50%': { boxShadow: '0 0 0 12px rgba(201, 168, 76, 0)' } },
        shimmer:     { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        float:       { '0%, 100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-12px)' } },
        gradient:    { '0%, 100%': { backgroundPosition: '0% 50%' }, '50%': { backgroundPosition: '100% 50%' } },
      },
      backdropBlur: { xs: '2px' },
      boxShadow: {
        'gold':    '0 0 0 3px rgba(201, 168, 76, 0.3)',
        'navy':    '0 4px 24px rgba(10, 35, 66, 0.25)',
        'card':    '0 2px 8px rgba(0,0,0,0.06), 0 8px 24px rgba(0,0,0,0.08)',
        'card-lg': '0 4px 16px rgba(0,0,0,0.08), 0 16px 48px rgba(0,0,0,0.12)',
      },
      spacing: { 18: '4.5rem', 22: '5.5rem', 68: '17rem', 76: '19rem', 84: '21rem', 88: '22rem' },
      zIndex: { 60: '60', 70: '70', 80: '80', 90: '90', 100: '100' },
      transitionTimingFunction: { 'spring': 'cubic-bezier(0.175, 0.885, 0.32, 1.275)' },
    },
  },
  plugins: [],
};
