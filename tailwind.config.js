const { palette } = require('./src/constants/palette');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  // Each weight is its own font family in React Native, so weight utilities are disabled.
  // Use the family tokens below (font-bold, font-medium, ...) instead.
  corePlugins: {
    fontWeight: false,
  },
  theme: {
    // Replace (not extend) colours so only design tokens are available.
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      ...palette,
    },
    extend: {
      fontFamily: {
        display: ['BricolageGrotesque_800ExtraBold'],
        title: ['BricolageGrotesque_600SemiBold'],
        body: ['PlusJakartaSans_400Regular'],
        medium: ['PlusJakartaSans_500Medium'],
        bold: ['PlusJakartaSans_700Bold'],
      },
      fontSize: {
        display: ['32px', { lineHeight: '36px' }],
        title: ['22px', { lineHeight: '28px' }],
        body: ['16px', { lineHeight: '24px' }],
        label: ['14px', { lineHeight: '20px' }],
        caption: ['12px', { lineHeight: '16px' }],
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '20px',
        full: '999px',
      },
    },
  },
  plugins: [],
};
