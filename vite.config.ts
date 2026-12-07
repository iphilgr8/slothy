import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  define: {
    // Datum des Builds, angezeigt neben der Versionsnummer (src/version.ts)
    __BUILD_DATE__: JSON.stringify(new Date().toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' })),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      workbox: {
        // auch Bilder und die (lateinische) Schrift offline verfügbar machen
        globPatterns: ['**/*.{js,css,html,svg,png}', '**/nunito-latin-wght-*.woff2'],
        // Erinnerungen fürs Trainingsziel (public/reminder-sw.js)
        importScripts: ['reminder-sw.js'],
      },
      manifest: {
        name: 'Slothy – Haltungstraining',
        short_name: 'Slothy',
        description: 'Verspieltes Haltungs- und Heimtraining mit Slothy dem Faultier',
        lang: 'de',
        id: '/',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#FBF6EC',
        theme_color: '#2F6B4F',
        // Slothy erscheint im „Teilen“-Menü von Android (z. B. in der YouTube-App)
        share_target: {
          action: '/trainings',
          method: 'GET',
          params: { title: 'title', text: 'text', url: 'url' },
        },
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
    }),
  ],
})
