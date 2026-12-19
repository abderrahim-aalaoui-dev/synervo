import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // On GitHub Pages the site lives under /synervo/
  base: process.env.GITHUB_PAGES ? '/synervo/' : '/',
})