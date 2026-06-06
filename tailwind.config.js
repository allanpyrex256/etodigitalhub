/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px rgba(45, 212, 191, 0.22), 0 24px 80px rgba(0, 0, 0, 0.45)',
      },
      colors: {
        ink: '#07080d',
        panel: '#0d1018',
        coral: '#ff4f7b',
        mint: '#57e6c3',
        gold: '#f7ce67',
      },
    },
  },
  plugins: [],
};
