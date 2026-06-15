import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Served from https://<user>.github.io/CoupleQuestion-DailyDeck/
  base: process.env.GITHUB_PAGES ? "/CoupleQuestion-DailyDeck/" : "/",
  plugins: [react()],
})
