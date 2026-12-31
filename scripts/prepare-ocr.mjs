import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

// Serve every OCR asset from the app origin, including all CPU variants the worker selects.
const require = createRequire(import.meta.url)
const runtime = require.resolve('tesseract.js')
const core = dirname(createRequire(runtime).resolve('tesseract.js-core'))
const dest = new URL('../public/ocr/', import.meta.url)
await mkdir(dest, { recursive: true })
const copy = (from, name) => copyFile(from, new URL(name, dest))
for (const name of ['worker.min.js', 'worker.min.js.LICENSE.txt']) {
  await copy(require.resolve('tesseract.js/dist/' + name), name)
}
for (const variant of ['', '-simd', '-relaxedsimd']) {
  const name = 'tesseract-core' + variant + '-lstm.wasm.js'
  await copy(join(core, name), name)
}
for (const language of ['eng', 'tel']) {
  const name = language + '.traineddata.gz'
  await copy(require.resolve('@tesseract.js-data/' + language + '/4.0.0_best_int/' + name), name)
}
await copy(join(core, 'LICENSE'), 'LICENSE.txt')
await writeFile(new URL('NOTICE.txt', dest), [
  'Tesseract.js and tesseract.js-core, Apache 2.0, https://github.com/naptha/tesseract.js',
  'English and Telugu Tesseract trained data from @tesseract.js-data (https://github.com/naptha/tessdata).',
  'https://github.com/tesseract-ocr/tessdata_best',
].join('\n'))
