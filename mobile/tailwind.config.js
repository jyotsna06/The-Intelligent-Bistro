/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bistro: {
          ivory: '#FAF7F2',
          cream: '#F3EDE3',
          sand: '#E5D9C8',
          linen: '#D9CBB5',
          espresso: '#1C1008',
          cocoa: '#4A3428',
          muted: '#7A6558',
          terracotta: '#B55233',
          terracottaDark: '#8F3D24',
          sage: '#5E7A62',
          gold: '#C4A035',
          surface: '#FFFFFF',
          card: '#FFFDF9',
        },
      },
      fontFamily: {
        display: ['Georgia', 'serif'],
        sans: ['System'],
      },
      boxShadow: {
        soft: '0 2px 12px rgba(28, 16, 8, 0.06)',
        card: '0 4px 20px rgba(28, 16, 8, 0.08)',
        lift: '0 8px 28px rgba(28, 16, 8, 0.12)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
