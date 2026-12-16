import { copyFileSync } from 'node:fs'

// GitHub Pages serves 404.html for unknown paths — needed for React Router.
copyFileSync('dist/index.html', 'dist/404.html')
console.log('Copied dist/index.html → dist/404.html')
