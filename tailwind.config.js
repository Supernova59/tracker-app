const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Les valeurs claires et sombres sont dans src/index.css.
      colors: {
        floor: token('floor'),
        surface: token('surface'),
        sunken: token('sunken'),
        line: token('line'),
        ink: token('ink'),
        muted: token('muted'),
        action: token('action'),
        link: token('link'),
        gear: token('gear'),
        far: token('far'),
        'on-plate': token('on-plate'),
        plate: { red: token('red'), blue: token('blue'), yellow: token('yellow'), green: token('green'), 'red-far': token('red-far') },
      },
      fontFamily: { sans: ['"Archivo Variable"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
