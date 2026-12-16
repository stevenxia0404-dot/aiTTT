import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { viteSingleFile } from "vite-plugin-singlefile"
import { inspectAttr } from 'kimi-plugin-inspect-react'
import devMarksReceiver from './dev-marks-plugin'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [devMarksReceiver(), inspectAttr(), react(), viteSingleFile()],
  server: {
    port: 3000,
  },
  build: {
    target: 'es2018',
    chunkSizeWarningLimit: 2000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
