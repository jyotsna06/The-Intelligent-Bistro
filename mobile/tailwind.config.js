/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bistro: {
          cream: '#F7F2EA',
          sand: '#E8DFD0',
          espresso: '#2C1810',
          cocoa: '#5C3D2E',
          terracotta: '#C45C3E',
          sage: '#6B8F71',
          gold: '#D4A853',
        },
      },
      fontFamily: {
        display: ['Georgia'],
      },
    },
  },
  plugins: [],
};
