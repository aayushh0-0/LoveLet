import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Design tokens from asset pack / styles/design-tokens.css
        al: {
          cream: '#FFF6D0',
          'cream-light': '#FFF9E8',
          parchment: '#F5E9D5',
          forest: '#2D5A27',
          'forest-deep': '#1F421C',
          'hot-pink': '#FF3EA5',
          sage: '#D8E3D1',
          'antique-gold': '#C9A86A',
          ink: '#3C3325',
          muted: '#756B58',
          border: 'rgba(92, 75, 43, .42)',
          shadow: '0 14px 38px rgba(70, 49, 20, .13)',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', '"Trebuchet MS"', 'sans-serif'],
        script: ['var(--font-script)', '"Brush Script MT"', 'cursive'],
      },
      borderRadius: {
        'card': '22px',
        'pill': '999px',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'petal-fall': 'petalFall 10s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        petalFall: {
          '0%': { transform: 'translateY(-10vh) rotate(0deg)' },
          '100%': { transform: 'translateY(100vh) rotate(360deg)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
