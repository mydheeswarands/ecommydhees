/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#183D2B',
          dark: '#122F21',
          light: '#24523B',
          soft: '#EEF3F0',
        },
        beige: {
          DEFAULT: '#F5F1EB',
          warm: '#EDE7DD',
          light: '#FAF8F5',
        },
        charcoal: {
          DEFAULT: '#242424',
          muted: '#5A5A5A',
          light: '#767676',
        },
        wood: {
          DEFAULT: '#8C6239',
          light: '#B38B62',
          dark: '#664324',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(24, 61, 43, 0.05)',
        'card-hover': '0 10px 28px rgba(24, 61, 43, 0.10)',
        soft: '0 4px 20px rgba(0, 0, 0, 0.04)',
      },
      borderRadius: {
        xl2: '1rem',
      },
    },
  },
  plugins: [],
};
