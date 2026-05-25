/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0F0F0F', muted: '#6B6B6B', faint: '#9A9A9A' },
        surface: { DEFAULT: '#FFFFFF', alt: '#F7F7F5', sunken: '#EFEFEC' },
        line: '#E5E5E2',
        brand: {
          DEFAULT: '#00AEEF',
          hover: '#0095D1',
          dark: '#007AA7',
          soft: '#E0F4FD',
          tint: '#F2FBFE',
        },
        teal: {
          DEFAULT: '#0E5A5A',
          soft: '#E2F1F1',
        },
        success: '#1F9D55',
        danger: '#D14343',
      },
      fontFamily: {
        sans: ['Outfit', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
        display: ['Outfit', 'ui-sans-serif', 'system-ui'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      fontSize: {
        'display-xl': ['clamp(2.75rem, 6vw + 1rem, 5.5rem)', { lineHeight: '1.02', letterSpacing: '-0.03em' }],
        'display-lg': ['clamp(2rem, 3.5vw + 1rem, 3.75rem)', { lineHeight: '1.05', letterSpacing: '-0.025em' }],
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,15,15,0.04)',
        hover: '0 8px 24px -8px rgba(15,15,15,0.12)',
      },
      maxWidth: {
        container: '1240px',
      },
    },
  },
  plugins: [],
};
