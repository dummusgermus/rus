import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Custom domain (rus.erikmueller.io) is served from the site root.
export default defineConfig({
  plugins: [react()],
  base: '/',
})
