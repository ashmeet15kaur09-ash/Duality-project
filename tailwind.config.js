/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        crimson: {
          DEFAULT: '#E63950',
          deep: '#C91F3D',
          light: '#F26B7D',
        },
        rose: {
          soft: '#FCE8ED',
          blush: '#FDF4F6',
        },
        'warm-white': '#FFFDFD',
        charcoal: {
          DEFAULT: '#191923',
          soft: '#252534',
        },
        'muted-gray': '#777783',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        editorial: '0 20px 50px -15px rgba(25, 25, 35, 0.08)',
        crimson: '0 14px 36px -10px rgba(201, 31, 61, 0.28)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
};
