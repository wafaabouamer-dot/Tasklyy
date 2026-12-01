export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { primary: '#7545F5', deep: '#5B2ED6', lav: '#EEE8FF', page: '#FAF9FF', ink: '#17152C', mute: '#6A6682' },
    fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
    boxShadow: { soft: '0 24px 60px rgba(91,46,214,.16)', card: '0 2px 10px rgba(23,21,44,.06)' }
  } },
  plugins: []
}
