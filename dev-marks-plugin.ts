// dev-frame 标注收件通道（Vite 专用，仅 dev 生效）—— 零额外进程版
//
// 为什么要有它：浏览器剪贴板在内嵌预览 / iframe 里经常被拒，
// 而且 navigator.clipboard.writeText 是异步的，try/catch 抓不到失败、
// 界面还显示「已复制」＝假成功。独立收件服务（mark-receiver.js，8787）
// 又必须常驻跑着，忘了起就整个通道哑掉。
//
// 用法（vite.config.ts）：
//   import devMarksReceiver from './dev-marks-plugin'
//   export default defineConfig({ plugins: [devMarksReceiver(), react(), ...] })
//
// 端点（同源，插件 apply:'serve'，生产构建零痕迹）：
//   POST /api/dev-marks  body = Mark[] → <项目根>/.workbuddy/marks.json（最新快照）
//                                      + .workbuddy/marks.jsonl（每次一行，永不丢）
//   GET  /api/dev-marks  取最新快照
// 用户标完说一声，AI 直接读文件，不用复制粘贴、不用点按钮。

import type { Plugin } from 'vite'
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

export default function devMarksReceiver(): Plugin {
  return {
    name: 'wb-dev-marks',
    apply: 'serve',
    configureServer(server) {
      const dir = resolve(server.config.root, '..', '.workbuddy')
      const snap = resolve(dir, 'marks.json')
      const log = resolve(dir, 'marks.jsonl')
      server.middlewares.use('/api/dev-marks', (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return }
        if (req.method === 'GET') {
          try { res.end(existsSync(snap) ? readFileSync(snap, 'utf8') : JSON.stringify({ marks: [], count: 0 })) }
          catch { res.end(JSON.stringify({ marks: [], count: 0 })) }
          return
        }
        if (req.method !== 'POST') { res.statusCode = 405; res.end(JSON.stringify({ ok: false })); return }
        let raw = ''
        req.on('data', (c: Buffer) => { raw += c.toString(); if (raw.length > 4_000_000) req.destroy() })
        req.on('end', () => {
          try {
            const marks = JSON.parse(raw || '[]')
            if (!Array.isArray(marks)) throw new Error('expect an array of marks')
            mkdirSync(dir, { recursive: true })
            const ts = new Date().toISOString()
            writeFileSync(snap, JSON.stringify({ updatedAt: ts, count: marks.length, marks }, null, 2), 'utf8')
            appendFileSync(log, JSON.stringify({ ts, count: marks.length, marks }) + '\n', 'utf8')
            res.end(JSON.stringify({ ok: true, count: marks.length, savedTo: snap }))
          } catch (e) { res.statusCode = 400; res.end(JSON.stringify({ ok: false, error: String(e) })) }
        })
      })
    },
  }
}
