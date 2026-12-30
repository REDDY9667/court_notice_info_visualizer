import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

if (process.env.NOTICE_AI === 'browser') process.exit(0)

const revision = '751bff37182d3f1213fa05d7196b954e230abad9'
const base = 'https://huggingface.co/Xenova/all-MiniLM-L6-v2/resolve/' + revision + '/'
const assets = {
  'onnx/model_quantized.onnx': 'afdb6f1a0e45b715d0bb9b11772f032c399babd23bfc31fed1c170afc848bdb1',
  'tokenizer.json': 'da0e79933b9ed51798a3ae27893d3c5fa4a201126cef75586296df9b4d2c62a0',
  'tokenizer_config.json': '9261e7d79b44c8195c1cada2b453e55b00aeb81e907a6664974b4d7776172ab3',
}
const sha256 = data => createHash('sha256').update(data).digest('hex')
const directory = new URL('../public/minilm/', import.meta.url)
await mkdir(directory, { recursive: true })
for (const [name, expected] of Object.entries(assets)) {
  const destination = new URL(name.split('/').at(-1), directory)
  const existing = await readFile(destination).catch(() => null)
  if (existing && sha256(existing) === expected) continue
  const response = await fetch(base + name, { signal: AbortSignal.timeout(120_000) })
  if (!response.ok) throw Error('Model download failed: ' + response.status)
  const data = new Uint8Array(await response.arrayBuffer())
  if (sha256(data) !== expected) throw Error('Unexpected contents for ' + name)
  await writeFile(destination, data)
}
console.log('MiniLM assets verified. Restart Vite or rebuild to enable local AI.')
