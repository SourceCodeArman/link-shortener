/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#3B82F6',
          hover: '#2563EB',
        },
        success: {
          DEFAULT: '#10B981',
          hover: '#059669',
        },
        error: {
          DEFAULT: '#EF4444',
          hover: '#DC2626',
        },
        warning: {
          DEFAULT: '#F59E0B',
          hover: '#D97706',
        },
        text: {
          primary: '#111827',
          secondary: '#6B7280',
        },
        background: {
          DEFAULT: '#F9FAFB',
          card: '#FFFFFF',
        },
      },
    },
  },
  plugins: [],
}

