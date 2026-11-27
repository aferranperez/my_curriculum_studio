import type { Config } from 'tailwindcss'

export default {
  content: [],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [require('daisyui')],
  daisyui: {
    themes: [
      {
        light: {
          ...require('daisyui/src/theming/themes')['light'],
          primary: '#0284c7',
          'primary-content': '#ffffff',
          secondary: '#0f172a',
          accent: '#0ea5e9',
          neutral: '#1e293b',
          'base-100': '#ffffff',
          'base-200': '#f8fafc',
          'base-300': '#e2e8f0',
          'base-content': '#0f172a',
        },
        dark: {
          ...require('daisyui/src/theming/themes')['dark'],
          primary: '#38bdf8',
          'primary-content': '#082f49',
          secondary: '#e2e8f0',
          accent: '#0ea5e9',
          neutral: '#1e293b',
          'base-100': '#0b1120',
          'base-200': '#111827',
          'base-300': '#1e293b',
          'base-content': '#f1f5f9',
        },
      },
    ],
  },
} satisfies Config
