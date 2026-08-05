import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // In production the same Cloud Run service serves both the API and
      // the built static assets, so relative /api calls just work. Locally,
      // proxy them to the Express dev server (server/package.json "dev" on
      // port 8081) so the frontend can use the same relative paths.
      '/api': 'http://localhost:8081',
    },
  },
})
