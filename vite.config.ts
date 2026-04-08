import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const weeklyDataUrl =
  process.env.WEEKLY_DATA_URL ?? 'https://spotifyuserstats-production.up.railway.app'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/insights': {
        target: weeklyDataUrl,
        changeOrigin: true,
        rewrite: () => '/insights',
      },
    },
  },
})
