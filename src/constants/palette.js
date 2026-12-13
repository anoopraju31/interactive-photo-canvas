// Single source of truth for colours. Shared by tailwind.config.js (className tokens)
// and Skia drawing code, which cannot use className. See specs/DESIGN.md §2.
// CommonJS so tailwind.config.js can require it.

const palette = {
  // Brand and accents
  grape: '#6C47FF',
  bubblegum: '#FF4D9D',
  lime: '#C6FF3D',
  sky: '#3DD8FF',

  // Status
  success: '#2EE59D',
  sunny: '#FFC83D',
  danger: '#FF5A5F',
  white: '#FFFFFF',

  // Ink neutrals (chrome)
  ink: {
    950: '#0E0B1A',
    900: '#17132A',
    800: '#221C3B',
    700: '#332B52',
    400: '#8A84A8',
    200: '#D9D6E8',
  },
};

module.exports = { palette };
