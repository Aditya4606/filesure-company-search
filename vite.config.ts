import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Relative base so the same build works on Vercel and on a GitHub Pages sub-path.
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] })
