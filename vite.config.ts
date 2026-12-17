import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Custom domain (rus.erikmueller.io) is served from the site root.
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/lexicon/nouns.json')) return 'lex-nouns'
          if (id.includes('/lexicon/adjectives.json')) return 'lex-adjectives'
          if (id.includes('/lexicon/verbs.json')) return 'lex-verbs'
        },
      },
    },
  },
  test: {
    environment: 'node',
  },
})
