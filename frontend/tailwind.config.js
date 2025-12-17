// tailwind.config.js
module.exports = {
  darkMode: 'class', // we'll switch dark mode via a class on <html>
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary brand colors
        primary: {
          50:  '#eef6ff',
          100: '#dbeeff',
          200: '#b7ddff',
          300: '#83c4ff',
          400: '#4faaff',
          500: '#2563eb', // main (used in plan)
          600: '#1f4fd6',
          700: '#1a42ad',
          800: '#153285',
          900: '#10265f'
        },
        // Accent / highlight
        accent: {
          50: '#f0fdf9',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6', // main accent
        },
        // Soft neutrals for backgrounds/cards/text
        surface: {
          DEFAULT: '#ffffff', // light card background
          muted: '#f3f4f6',
        },
        neutral: {
          50:  '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#0f1722',
        },
        // Additional semantic names
        'bg-light': '#f9fafb',
        'bg-dark': '#0b1220',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.25rem'
      },
      boxShadow: {
        'soft': '0 6px 18px rgba(16,24,40,0.06)',
        'elevated': '0 10px 30px rgba(2,6,23,0.12)'
      }
    },
  },
  plugins: [
    require('@tailwindcss/line-clamp'),
  ],
};
