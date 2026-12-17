import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  // Relativo: funciona en Netlify (raíz) y en GitHub Pages (/purrfect-print/)
  base: './',
  plugins: [
    tailwindcss(),
    react()
  ],
  server: {
    port: 5174
  }
})
