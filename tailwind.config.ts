import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Axis v2: cool graphite neutrals with an ice-blue signal colour.
        bg: '#07080a',
        bg2: '#0b0d10',
        surface: '#101217',
        'surface-2': '#171a20',
        accent: '#8fb3ff',
        'accent-2': '#6f9bff',
        'accent-light': '#121a2c',
        cyan: '#6fdcb0',
        magenta: '#c4b5ff',
        orange: '#a9c4ff',
        border: '#1b1e25',
        'border-strong': '#292d36',
        text: '#eef0f4',
        muted: '#959ba7',
        faint: '#5f6572',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'Geist', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Helvetica', 'Arial', 'sans-serif'],
        body: ['Geist', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        glow: '0 12px 40px -12px rgba(143,179,255,.55)',
        'glow-lg': '0 30px 80px -40px rgba(143,179,255,.35)',
        window: '0 50px 120px -30px rgba(0,0,0,1), 0 0 0 1px rgba(255,255,255,.08)',
        card: '0 40px 100px -30px rgba(0,0,0,.9), 0 0 0 1px rgba(255,255,255,.04)',
        hairline: 'inset 0 1px 0 rgba(255,255,255,.04), 0 0 0 1px rgba(255,255,255,.06)',
        lift: '0 0 0 .5px rgba(255,255,255,.12), 0 1px 1px -1px rgba(0,0,0,.6), 0 1px 2px rgba(0,0,0,.4)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(.2,.7,.2,1)',
        spring: 'cubic-bezier(.28,1.4,.36,1)',
      },
    },
  },
  plugins: [],
} satisfies Config;
