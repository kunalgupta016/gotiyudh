import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const isItchBuild = process.env.ITCH_BUILD === 'true';

export default defineConfig({
  base: isItchBuild ? './' : '/',
  build: {
    outDir: isItchBuild ? 'dist-itch' : 'dist',
    assetsDir: isItchBuild ? '' : 'assets',
  },
  server: {
    allowedHosts: true,
    proxy: {
      '/ws': {
        target: 'ws://localhost:8080',
        ws: true,
        rewrite: (path) => path.replace(/^\/ws/, ''),
      },
    },
  },
  preview: {
    allowedHosts: true,
    proxy: {
      '/ws': {
        target: 'ws://localhost:8080',
        ws: true,
        rewrite: (path) => path.replace(/^\/ws/, ''),
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    ...(!isItchBuild
      ? [
          VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png'],
            manifest: {
              name: 'GOTI YUDH – Indian Village 3D Board Game',
              short_name: 'Goti Yudh',
              description:
                'Play Goti Yudh, a traditional Indian village 3D strategy board game offline with friends.',
              theme_color: '#1a0d09',
              background_color: '#1a0d09',
              display: 'standalone',
              orientation: 'any',
              start_url: '/',
              scope: '/',
              icons: [
                {
                  src: 'pwa-192x192.png',
                  sizes: '192x192',
                  type: 'image/png',
                  purpose: 'any',
                },
                {
                  src: 'pwa-512x512.png',
                  sizes: '512x512',
                  type: 'image/png',
                  purpose: 'any maskable',
                },
              ],
            },
            workbox: {
              globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
              maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
            },
          }),
        ]
      : []),
  ],
});
