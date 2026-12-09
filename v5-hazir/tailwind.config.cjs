/** SUPPA CO design tokens → Tailwind. Colours are CSS variables so light/dark themes swap at runtime. */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: [
    './src/**/*.{html,js}',
    './scripts/*.mjs',
  ],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1536px' },
    extend: {
      colors: {
        bg: v('bg'),
        'bg-2': v('bg-2'),
        surface: v('surface'),
        ink: v('ink'),
        'ink-2': v('ink-2'),
        line: v('line'),
        gold: { DEFAULT: v('gold'), light: v('gold-light'), dark: v('gold-dark') },
        brand: { red: v('red'), black: '#080808' },
        // Fixed brand values (independent of theme)
        coal: { 900: '#080808', 800: '#141414', 700: '#1C1C1C' },
        cream: '#F5F2EB',
        wa: '#25D366',
      },
      fontFamily: {
        display: ['"Antonio Variable"', 'Antonio', '"Arial Narrow"', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Manrope Variable"', 'Manrope', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { eyebrow: '0.28em', wideish: '0.16em' },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'in-out-quart': 'cubic-bezier(0.76, 0, 0.24, 1)',
      },
      maxWidth: { site: '1480px' },
      zIndex: { header: '60', menu: '70', wa: '65', lightbox: '90', loader: '100' },
    },
  },
  plugins: [require('flowbite/plugin')],
};
