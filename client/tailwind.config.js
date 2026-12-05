/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        'xs': '380px',
        '3xl': '1920px',
        '4xl': '2560px',
      },
      colors: {
        brand: {
          primary: 'var(--brand-primary)',
          secondary: 'var(--brand-secondary)',
          light: 'var(--brand-light)',
        },
        surface: {
          canvas: 'var(--bg-canvas)',
          base: 'var(--bg-surface)',
          elevated: 'var(--bg-surface-2)',
          border: 'var(--border-subtle)',
        },
        ink: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'soft': '0 1px 3px rgba(41, 40, 36, 0.05), 0 1px 2px rgba(41, 40, 36, 0.04)',
        'card': '0 4px 18px -2px rgba(41, 40, 36, 0.06)',
        'modal': '0 20px 44px -12px rgba(25, 25, 22, 0.22)',
      }
    },
  },
  plugins: [],
}
