/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        physics: {
          mechanics: {
            DEFAULT: '#F59E0B',
            light: '#FBBF24',
            dark: '#B45309',
            glow: 'rgba(245, 158, 11, 0.15)',
          },
          em: {
            DEFAULT: '#06B6D4',
            light: '#22D3EE',
            dark: '#0E7490',
            glow: 'rgba(6, 182, 212, 0.15)',
          },
          waves: {
            DEFAULT: '#38BDF8',
            light: '#7DD3FC',
            dark: '#0369A1',
            glow: 'rgba(56, 189, 248, 0.15)',
          },
          quantum: {
            DEFAULT: '#8B5CF6',
            light: '#A78BFA',
            dark: '#6D28D9',
            glow: 'rgba(139, 92, 246, 0.15)',
          },
          nuclear: {
            DEFAULT: '#10B981',
            light: '#34D399',
            dark: '#047857',
            glow: 'rgba(16, 185, 129, 0.15)',
          },
          foundations: {
            DEFAULT: '#F43F5E',
            light: '#FB7185',
            dark: '#BE123C',
            glow: 'rgba(244, 63, 94, 0.15)',
          },
        }
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        }
      }
    },
  },
  plugins: [],
}
