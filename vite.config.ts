import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  define: {
    __LOCAL_AI__: process.env.NOTICE_AI !== 'browser' && ['model_quantized.onnx', 'tokenizer.json', 'tokenizer_config.json']
      .every(file => existsSync('public/minilm/' + file)),
  },
  worker: { format: 'es' },
  optimizeDeps: { include: ['@huggingface/tokenizers', 'onnxruntime-web/wasm', 'tesseract.js'] },
  server: {
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,der}', '.npmrc', '.yarnrc.yml',
        '**/.git/**', '**/.notice-private/**', '**/.venv/**'],
    },
  },
})
