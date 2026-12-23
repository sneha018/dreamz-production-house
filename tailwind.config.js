/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // colours come from CSS variables (see index.css) so any section can switch
        // between the black theme and the white theme with one class: .theme-light
        ink: 'rgb(var(--c-ink) / <alpha-value>)',     // background
        coal: 'rgb(var(--c-coal) / <alpha-value>)',   // raised panels
        smoke: 'rgb(var(--c-smoke) / <alpha-value>)', // lines
        bone: 'rgb(var(--c-bone) / <alpha-value>)',   // main text
        mute: 'rgb(var(--c-mute) / <alpha-value>)',   // secondary text
        gold: 'rgb(var(--c-accent) / <alpha-value>)', // accent (kept monochrome)
      },
      fontFamily: {
        display: ['"Bodoni Moda"', 'Didot', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'Arial', 'sans-serif'],
      },
      letterSpacing: {
        luxe: '0.32em',
      },
      transitionTimingFunction: {
        luxe: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
