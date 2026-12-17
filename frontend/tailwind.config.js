/** @type {import('tailwindcss').Config} */

// Charte SecrétaireDalenda, construite à partir du logo :
//  - brand : vert d'eau du logo (#2A9D8F = 500). Les boutons utilisent le 600, plus foncé,
//    pour garder un contraste suffisant avec le texte blanc (accessibilité).
//  - ink   : bleu nuit du texte du logo (#14213D = 900), pour les accents sobres.
//  - gold  : jaune de la coche du logo, pour les touches ponctuelles.
const brand = {
  50: '#EFF8F6',
  100: '#D7EFEA',
  200: '#B0DED6',
  300: '#80C8BC',
  400: '#4EAFA1',
  500: '#2A9D8F',
  600: '#1F8073',
  700: '#1A6B61',
  800: '#175750',
  900: '#144842',
  950: '#0A2926',
};

const ink = {
  50: '#F2F5F9',
  100: '#E2E8F0',
  200: '#C5D0E0',
  300: '#9AABC5',
  400: '#6C81A5',
  500: '#4C6188',
  600: '#384B6F',
  700: '#2C3B5A',
  800: '#1F2C47',
  900: '#14213D',
  950: '#0B1426',
};

const gold = {
  50: '#FDF8EC',
  100: '#FAEFCF',
  200: '#F4DE9C',
  300: '#EECB69',
  400: '#E9B949',
  500: '#D9A12C',
  600: '#B98220',
  700: '#94631C',
  800: '#784F1D',
  900: '#64421C',
};

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Les anciennes couleurs bleues et violettes de l'interface suivent la charte du logo
        blue: brand,
        sky: brand,
        indigo: ink,
        violet: ink,
        purple: ink,
        brand,
        ink,
        gold,
        primary: {
          DEFAULT: brand[600],
          dark: brand[700],
        },
        navy: ink[900],
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
        display: ['Outfit', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
