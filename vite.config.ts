import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      workbox: {
        // auch Bilder und die (lateinische) Schrift offline verfügbar machen
        globPatterns: ['**/*.{js,css,html,svg,png}', '**/nunito-latin-wght-*.woff2'],
      },
      manifest: {
        name: 'Slothy – Haltungstraining',
        short_name: 'Slothy',
        description: 'Verspieltes Haltungs- und Heimtraining mit Slothy dem Faultier',
        lang: 'de',
        start_url: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#FBF6EC',
        theme_color: '#2F6B4F',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
