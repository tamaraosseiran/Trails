import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        trail: {
          50: '#faf9f7',
          100: '#f2efe9',
          200: '#e4ddd2',
          300: '#cfc4b5',
          400: '#b5a593',
          500: '#9e8e7b',
          600: '#8a7868',
          700: '#726459',
          800: '#5f534b',
          900: '#4e4540',
          950: '#2a2421',
        },
      },
    },
  },
  plugins: [],
}

export default config
