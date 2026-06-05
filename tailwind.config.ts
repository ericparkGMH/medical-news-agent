import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        who: '#0093D5',
        cdc: '#005695',
        nih: '#20603D',
        pubmed: '#6B48FF',
        medicalxpress: '#E85D04',
        googlenews: '#4285F4',
        reuters: '#FF8000',
      },
    },
  },
  plugins: [],
};
export default config;
