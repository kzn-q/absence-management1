/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        obsidian: {
          950: '#080B10',
          900: '#0D1117',
          800: '#161B27',
          700: '#1E2535',
          600: '#252E42',
        },
        sapphire: {
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
        },
        emerald: {
          400: '#34D399',
          500: '#10B981',
        },
        amber: {
          400: '#FBBF24',
          500: '#F59E0B',
        },
        rose: {
          400: '#FB7185',
          500: '#F43F5E',
        }
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(59, 130, 246, 0.15)',
        'glow-green': '0 0 20px rgba(16, 185, 129, 0.15)',
        'glow-red': '0 0 20px rgba(244, 63, 94, 0.15)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
      }
    }
  },
  plugins: []
}
