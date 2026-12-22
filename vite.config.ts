import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // The content security policy only allows files served from this site.
  build: { assetsInlineLimit: 0 },
})
