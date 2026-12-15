import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// No dev, /api vai para a API local; o build sai em dist (servido pelo nginx).
export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist' },
  server: { proxy: { '/api': 'http://localhost:8080' } },
})
