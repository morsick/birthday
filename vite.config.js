import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // For GitHub Pages the workflow builds with VITE_BASE_PATH=/birthday/.
  base: process.env.VITE_BASE_PATH || '/',
  build: {
    rollupOptions: {
      // Две страницы: приглашение (/) и квиз (/quiz/).
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        quiz: resolve(import.meta.dirname, 'quiz/index.html'),
      },
    },
  },
})
