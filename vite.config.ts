import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// https://vite.dev/config/
export default defineConfig({
  // webOS opens the app from file://: relative paths, and everything inlined
  // into index.html, because Chromium refuses to load module scripts from disk.
  base: './',
  plugins: [react(), viteSingleFile()],
  build: {
    // webOS TV 22 (2022) ships Chromium 87.
    target: 'chrome87',
  },
  server: {
    // Reachable from other devices on the network while developing.
    host: true,
  },
})
