/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f4ff',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
        },
      },
      backgroundColor: {
        'white/3': 'rgb(255 255 255 / 0.03)',
        'white/6': 'rgb(255 255 255 / 0.06)',
      },
      borderColor: {
        'white/8': 'rgb(255 255 255 / 0.08)',
        'white/15': 'rgb(255 255 255 / 0.15)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}
