/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Forest / naira-green palette
        green: {
          950: '#072A20', 900: '#0B3D2E', 800: '#114E3B',
          700: '#1A6B52', 600: '#2E8B6C', 100: '#DCEAE3', 50: '#EEF5F1',
        },
        // Brass / ochre accent
        brass: {
          700: '#9A6A1E', 600: '#B5832B', 500: '#C99A3C',
          300: '#E4C684', 100: '#F4E8CC',
        },
        // Ink
        ink: {
          900: '#13201B', 700: '#33433C', 500: '#5B6B63',
          300: '#94A39B',
        },
        line: '#DDE5E0',
        'line-2': '#E9EEEB',
        paper: '#F6F8F6',
      },
      fontFamily: {
        sans:  ['Inter', 'system-ui', 'sans-serif'],
        mono:  ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        '2xs': ['11px', { lineHeight: '1.4' }],
      },
      borderRadius: {
        DEFAULT: '14px',
        sm: '10px',
        lg: '20px',
      },
      boxShadow: {
        sm:  '0 1px 2px rgba(7,42,32,.06),0 1px 3px rgba(7,42,32,.05)',
        DEFAULT: '0 4px 14px rgba(7,42,32,.08),0 2px 6px rgba(7,42,32,.05)',
        lg:  '0 18px 50px rgba(7,42,32,.16)',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
