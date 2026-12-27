/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Merriweather', 'Lora', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        paper: {
          light: '#FDFBF7',
          border: '#E8E2D5',
          dark: '#161B22',
          darkBorder: '#2A313C',
        },
        brand: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
        },
      },
      boxShadow: {
        book: '0 10px 30px -10px rgba(15, 23, 42, 0.12), 0 4px 12px -4px rgba(15, 23, 42, 0.06), inset 6px 0 12px -6px rgba(15, 23, 42, 0.06)',
        'book-dark': '0 14px 36px -10px rgba(0, 0, 0, 0.55), inset 6px 0 12px -6px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  plugins: [],
};
