/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F5F0E6',
        parchment: '#EDE4D5',
        sage: '#DCE4D8',
        forest: {
          DEFAULT: '#263D32',
          deep: '#1D3027',
          soft: '#355244',
        },
        gold: {
          DEFAULT: '#B68B53',
          soft: '#CBA675',
        },
        terracotta: {
          DEFAULT: '#C66B58',
          deep: '#B05947',
        },
        sand: '#D9CBB7',
        charcoal: '#30302D',
        'warm-gray': '#6E6A60',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        editorial: '0 14px 36px -14px rgba(48, 48, 45, 0.08)',
        forest: '0 12px 28px -10px rgba(38, 61, 50, 0.25)',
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
