/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          dark: '#0b0f1a',
          blue: '#00f6ff',
          red: '#ff003c',
          glass: 'rgba(255, 255, 255, 0.05)',
        }
      },
      animation: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'gradient-x': 'gradient-x 15s ease infinite',
      },
      keyframes: {
        'gradient-x': {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center',
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center',
          },
        },
      },
      boxShadow: {
        'neon-blue': '0 0 10px #00f6ff, 0 0 20px rgba(0, 246, 255, 0.3)',
        'neon-red': '0 0 10px #ff003c, 0 0 20px rgba(255, 0, 60, 0.3)',
      }
    },
  },
  plugins: [],
}
