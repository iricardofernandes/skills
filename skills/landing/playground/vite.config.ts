import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { AddressInfo } from 'node:net'
import { validateBrief, validateTweaks } from './src/schema'

// The studio saves two files next to this config; the agent reads them:
// the person's brief, and the values of the controls the agent exposed.
const STORES: Record<string, { file: string; validate: (input: unknown) => unknown }> = {
  '/__brief': { file: resolve(__dirname, 'landing.brief.json'), validate: validateBrief },
  '/__tweaks': { file: resolve(__dirname, 'landing.tweaks.json'), validate: validateTweaks },
}
const MAX_BODY = 100_000

function stores(): Plugin {
  return {
    name: 'landing-stores',
    configureServer(server) {
      for (const [path, store] of Object.entries(STORES)) {
        server.middlewares.use(path, (req, res) => {
          // These run before Vite's own host check, so they guard themselves
          // against DNS rebinding: only this server's loopback origin
          if (!fromThisServer(req.headers.host, req.headers.origin, server.httpServer?.address())) {
            res.statusCode = 403
            res.end()
            return
          }
          if (req.method === 'GET') {
            res.setHeader('content-type', 'application/json')
            res.end(existsSync(store.file) ? readFileSync(store.file, 'utf8') : 'null')
            return
          }
          if (req.method !== 'PUT') {
            res.statusCode = 405
            res.end()
            return
          }
          let body = ''
          req.on('data', (chunk) => {
            body += chunk
            if (body.length > MAX_BODY) req.destroy()
          })
          req.on('end', () => {
            try {
              // Only known keys, catalog values and capped text reach the file
              const value = store.validate(JSON.parse(body))
              writeFileSync(store.file, JSON.stringify(value, null, 2) + '\n')
              res.statusCode = 204
              res.end()
            } catch (error) {
              res.statusCode = 400
              res.end(`Invalid ${path.slice(3)}: ${(error as Error).message}`)
            }
          })
        })
      }
    },
  }
}

function fromThisServer(host: string | undefined, origin: string | undefined, address: AddressInfo | string | null | undefined) {
  if (!address || typeof address === 'string') return false
  const allowed = [`127.0.0.1:${address.port}`, `localhost:${address.port}`]
  if (!host || !allowed.includes(host)) return false
  return !origin || allowed.some((h) => origin === `http://${h}`)
}

export default defineConfig({
  plugins: [react(), stores()],
  server: { host: '127.0.0.1' },
  resolve: { dedupe: ['react', 'react-dom'] },
})
