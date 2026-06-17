import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const railwayBaseUrl =
  process.env.RAILWAY_BASE_URL ?? 'https://spotifyuserstats-production.up.railway.app'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/insights': {
        target: railwayBaseUrl,
        changeOrigin: true,
      },
      '/api/insights': {
        target: railwayBaseUrl,
        changeOrigin: true,
        rewrite: () => '/insights',
      },
      '/me': {
        target: railwayBaseUrl,
        changeOrigin: true,
      },
      '/login': {
        target: railwayBaseUrl,
        changeOrigin: true,
        rewrite: () => '/login',
      },
    },
  },
})
