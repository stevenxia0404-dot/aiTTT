import path from "path"
import { copyFileSync, rmSync } from "node:fs"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { viteSingleFile } from "vite-plugin-singlefile"
import { inspectAttr } from 'kimi-plugin-inspect-react'
import devMarksReceiver from './dev-marks-plugin'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    devMarksReceiver(), inspectAttr(), react(), viteSingleFile(),
    // 生产首页使用 Gemini2 纯净版；gemini.html（带标注层）仅用于 dev 预览
    { name: 'use-gemini-prod', apply: 'build', closeBundle() {
        copyFileSync('public/gemini-prod.html', 'dist/index.html');
        rmSync('dist/gemini-prod.html', { force: true });
        rmSync('dist/gemini.html', { force: true });
      } },
  ],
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
