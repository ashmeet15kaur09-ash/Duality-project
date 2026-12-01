/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        lavender: {
          soft: '#E8DDF2',
          light: '#F3EAF7',
        },
        lilac: '#C7B5D9',
        plum: '#30213F',
        midnight: '#21172F',
        cherry: {
          DEFAULT: '#A8324A',
          muted: '#C86B7E',
        },
        dusty: '#E8BFCB',
        'warm-white': '#FFF9FC',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        editorial: '0 20px 50px -18px rgba(33, 23, 47, 0.12)',
        cherry: '0 14px 34px -10px rgba(168, 50, 74, 0.32)',
        midnight: '0 22px 60px -20px rgba(33, 23, 47, 0.35)',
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
