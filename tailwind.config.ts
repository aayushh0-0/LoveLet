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
          cream: {
            50: '#FFFCF5',
            100: '#FFF9E8',
            200: '#FFF6D0',
            300: '#FFF0B0',
            400: '#FFE880',
            500: '#FFE050',
            DEFAULT: '#FFF6D0',
          },
          'cream-light': '#FFF9E8',
          parchment: '#F5E9D5',
          forest: {
            50: '#F0F5EE',
            100: '#DCE8D8',
            200: '#B9D1B1',
            300: '#8BB78A',
            400: '#5D9D63',
            500: '#3D8340',
            600: '#2D5A27',
            700: '#244B20',
            800: '#1F421C',
            900: '#183516',
            DEFAULT: '#2D5A27',
            deep: '#1F421C',
          },
          'forest-deep': '#1F421C',
          'hot-pink': {
            50: '#FFF0F7',
            100: '#FFD8E8',
            200: '#FFB0D1',
            300: '#FF88BA',
            400: '#FF60A3',
            500: '#FF3EA5',
            600: '#E02D8C',
            700: '#C11F73',
            800: '#A2185A',
            900: '#831041',
            DEFAULT: '#FF3EA5',
          },
          sage: '#D8E3D1',
          'antique-gold': {
            50: '#F5EFE0',
            100: '#EBDCC1',
            200: '#DCC99A',
            300: '#CEB673',
            400: '#C4A655',
            500: '#B99550',
            600: '#A37F40',
            700: '#8C6933',
            800: '#755326',
            900: '#5E3D19',
            DEFAULT: '#C9A86A',
          },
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
        decorative: ['var(--font-script)', '"Brush Script MT"', 'cursive'],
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
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
        'border-glow': 'borderGlow 2s ease-in-out infinite',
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
        pulseSoft: {
          '0%, 100%': { opacity: '0.5', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.02)' },
        },
        borderGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(201, 168, 106, 0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(201, 168, 106, 0)' },
        },
      },
      transitionDuration: {
        'fast': '150ms',
        'normal': '200ms',
        'slow': '300ms',
      },
      transitionTimingFunction: {
        'ease-spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
