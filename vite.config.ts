import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,der}', '.npmrc', '.yarnrc.yml',
        '**/.git/**', '**/.notice-private/**', '**/.venv/**'],
    },
  },
})
