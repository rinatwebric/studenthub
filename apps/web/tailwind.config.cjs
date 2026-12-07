module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eaf4fe',
          100: '#d5e9fd',
          200: '#abd3fa',
          300: '#7abaf6',
          400: '#57a5f1',
          500: '#3390ec',
          600: '#2b82d9',
          700: '#1f6ab3'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        body: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      boxShadow: {
        soft: 'none',
        card: 'none'
      }
    }
  },
  plugins: []
};
