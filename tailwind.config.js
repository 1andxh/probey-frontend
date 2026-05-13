export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        border: 'var(--border)',
        muted: 'var(--muted)',
        'text-sub': 'var(--text-sub)',
        text: 'var(--text)',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Azeret Mono', 'monospace'],
        serif: ['Cormorant Garamond', 'serif'],
      },
      keyframes: {
        pulseFade: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '.3' },
        },
        reveal: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        toastIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        panelIn: {
          '0%': { opacity: '0', transform: 'translateY(-6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        pulseFade: 'pulseFade 1.4s ease-out infinite',
        reveal: 'reveal 180ms ease-out both',
        toastIn: 'toastIn 200ms ease-out both',
        panelIn: 'panelIn 200ms ease-out both',
      },
    },
  },
  plugins: [],
};
