/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        onyx: {
          DEFAULT: '#080A07',
          deep: '#050604',
          surface: '#141713',
          raised: '#1B1E19',
          hairline: 'rgba(255, 255, 255, 0.08)',
        },
        jekash: {
          lime: '#C8FF2E',
          bright: '#C4F814',
          deep: '#8EC200',
          ink: '#090C06',
        },
        ink: {
          primary: '#F5F8F3',
          secondary: '#A5AEA1',
          muted: '#778074',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        basalt: '26px',
        'basalt-lg': '28px',
      },
    },
  },
  plugins: [],
};
