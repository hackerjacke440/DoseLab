import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => ({
  base: './',
  publicDir: mode === 'single' ? false : 'public',
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
  plugins: [
    react(),
    mode === 'single' ? viteSingleFile() : VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'DoseLab', short_name: 'DoseLab', description: 'Calculs de médicaments — apprentissage', lang: 'fr', start_url: './', display: 'standalone',
        theme_color: '#075e66', background_color: '#f3f6f6',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png}'] },
    }),
  ],
}));
