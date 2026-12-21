import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import net from 'node:net'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'

function isPortOpen(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host })
    socket.once('connect', () => {
      socket.destroy()
      resolve(true)
    })
    socket.once('error', () => {
      socket.destroy()
      resolve(false)
    })
  })
}

function autoStartBackendPlugin() {
  let backendProc = null
  return {
    name: 'auto-start-wearaah-backend',
    async configureServer(server) {
      const backendDir = [
        path.resolve(process.cwd(), 'Wearaah_Backend'),
        path.resolve(process.cwd(), '..', 'Wearaah_Backend'),
      ].find((candidate) =>
        fs.existsSync(path.join(candidate, 'src', 'server.js'))
      )
      if (!backendDir) return

      const alreadyRunning = await isPortOpen(5001)
      if (alreadyRunning) return

      backendProc = spawn(
        process.execPath,
        ['--import', './env.js', 'src/server.js'],
        {
          cwd: backendDir,
          stdio: 'inherit',
          windowsHide: true,
        }
      )

      const cleanup = () => {
        if (backendProc && !backendProc.killed) {
          backendProc.kill()
          backendProc = null
        }
      }

      server.httpServer?.once('close', cleanup)
      process.once('exit', cleanup)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), autoStartBackendPlugin()],
  build: {
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-redux": ["@reduxjs/toolkit", "react-redux", "@tanstack/react-query"],
          "vendor-motion": ["framer-motion"],
          "vendor-swiper": ["swiper"],
          "vendor-icons": ["react-icons", "lucide-react"],
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
})
