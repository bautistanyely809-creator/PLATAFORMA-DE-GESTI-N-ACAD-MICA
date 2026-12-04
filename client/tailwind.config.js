/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          indigo: '#4056A1',
          indigoDeep: '#303F78',
          indigoHover: '#344889',
          indigoLight: '#8F9FE8',
          violet: '#8B7BD8',
          violetDeep: '#7968C9',
          lavender: '#B9A8F5',
          lavenderSoft: '#EAE4FC',
          turquoise: '#35A7A0',
          turquoiseDeep: '#268F88',
          turquoiseSoft: '#DDF3F0',
          amber: '#F0A85B',
        },
        edunova: {
          bg: 'var(--bg-canvas)',
          surface: 'var(--bg-surface)',
          surfaceAlt: 'var(--bg-surface-secondary)',
          surfaceElevated: 'var(--bg-surface-elevated)',
          border: 'var(--border-color)',
          borderSubtle: 'var(--border-secondary)',
          textPrimary: 'var(--text-primary)',
          textSecondary: 'var(--text-secondary)',
          textMuted: 'var(--text-disabled)',
          primary: 'var(--color-primary)',
          primaryHover: 'var(--color-primary-hover)',
          primarySoft: 'var(--color-primary-soft)',
          violet: 'var(--color-violet)',
          lavender: 'var(--color-lavender)',
          turquoise: 'var(--color-turquoise)',
          amber: 'var(--color-amber)',
          success: 'var(--color-success)',
          warning: 'var(--color-warning)',
          danger: 'var(--color-danger)',
          info: 'var(--color-info)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'soft': '0 1px 2px rgba(32, 38, 58, 0.04)',
        'card': '0 2px 8px -2px rgba(32, 38, 58, 0.06), 0 1px 3px rgba(32, 38, 58, 0.03)',
        'elevated': '0 12px 28px -6px rgba(23, 25, 35, 0.16), 0 4px 10px -2px rgba(23, 25, 35, 0.06)',
      }
    },
  },
  plugins: [],
}
