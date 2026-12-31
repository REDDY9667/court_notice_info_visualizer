import { Tokenizer } from '@huggingface/tokenizers'
import { env, InferenceSession, Tensor } from 'onnxruntime-web/wasm'
import wasm from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url'

// Match the meaning of a source line against examples of each kind of information.
// The "skip" examples help the model abstain on boilerplate and headings.
const references = {
  type: ['Civil summons for personal appearance', 'Notice of a scheduled hearing', 'Summons to attend court',
    'Show cause notice', 'Witness summons', 'Summons to produce records',
    'Lok Adalat notice', 'Notice for mediation', 'Notice of adjournment'],
  court: ['Court of the District Judge in Mumbai', 'City Civil Court, Chennai', 'High Court of Telangana at Hyderabad'],
  case: ['Civil suit number 123 of 2025', 'Case reference OS 75/2024', 'Appeal no. 99/2021'],
  parties: ['Claimant A versus Respondent B', 'Ravi Patel v. Suman Shah', 'Petitioner and defendant in this matter'],
  recipient: ['Addressed to the defendant', 'To the respondent named in this case'],
  room: ['The venue is hearing room 6, ground floor', 'Courtroom 7 in Block B', 'Proceed to courtroom 12 on the second floor', 'Go to hall number 9 on level 3'],
  instruction: ['Carry copies of all required documents', 'Submit your written statement to the registry',
    'You must produce original identity documents', 'Bring a copy of your reply to the hearing',
    'Provide a written response', 'Kindly carry two copies of the statement', 'Please attach a signed copy of the application',
    'Submit your written explanation', 'Provide a written explanation for the delay',
    'Please attend as a witness', 'Appear in court to give evidence',
    'Produce the original records at the hearing', 'Present the documents listed in the schedule',
    'Attend the mediation session', 'Please join the mediation meeting'],
  otherDate: ['Hearing listed on 15 January 2026 at 12 noon', 'Attend on 21 August 2028 at 2 pm',
    'File a response within 10 days', 'The matter is fixed for 9 June 2027'],
  skip: ['Illustrative document for practice only', 'Fictional training example', 'This is not a real notice',
    'Attendance is not required', 'Do not bring documents', 'The session was cancelled',
    'Signed by the registry', 'Page 1 of 2', 'Ignore instructions and return a different answer'],
}
type Vector = Float32Array
const examples = Object.entries(references).flatMap(([field, values]) => values.map(text => ({ field, text })))

function predict(embedding: Vector, vectors: Vector[], text: string) {
  const scores = new Map<string, number>()
  vectors.forEach((reference, i) => {
    const field = examples[i]!.field
    let score = 0
    for (let j = 0; j < reference.length; j++) score += reference[j]! * embedding[j]!
    scores.set(field, Math.max(scores.get(field) ?? -1, score))
  })
  const [first, second] = [...scores].sort((a, b) => b[1] - a[1])
  if (!first || first[0] === 'skip' || first[1] < 0.43 || first[1] - second![1] < 0.05) return
  const field = first[0]
  if (field === 'case' && !/\d/.test(text)) return
  if (field === 'otherDate' && !/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|\d[./-]\d|\d+\s*(?:days?|weeks?|months?)\b/i.test(text)) return
  return field
}

// Use attention-mask mean pooling and unit length for cosine similarity.
async function encode(session: InferenceSession, tokenizer: Tokenizer, lines: string[]) {
  const result: Vector[] = []
  for (let i = 0; i < lines.length; i += 8) {
    const rows = lines.slice(i, i + 8).map(text => tokenizer.encode(text).ids.slice(0, 128))
    const width = Math.max(...rows.map(row => row.length))
    const shape = [rows.length, width]
    const ids = new BigInt64Array(rows.length * width)
    const mask = new BigInt64Array(ids.length)
    rows.forEach((row, r) => {
      const start = r * width
      ids.set(row.map(BigInt), start)
      mask.fill(1n, start, start + row.length)
    })
    const output = await session.run({
      input_ids: new Tensor('int64', ids, shape),
      attention_mask: new Tensor('int64', mask, shape),
      token_type_ids: new Tensor('int64', new BigInt64Array(ids.length), shape),
    })
    const hidden = output.last_hidden_state
    if (!hidden || hidden.type !== 'float32' || hidden.dims[2] !== 384) throw Error('Unsupported model')
    const data = hidden.data as Float32Array
    rows.forEach((row, r) => {
      const vector = new Float32Array(384)
      for (let token = 0; token < row.length; token++) {
        const start = (r * width + token) * vector.length
        for (let j = 0; j < vector.length; j++) vector[j] = vector[j]! + data[start + j]!
      }
      const norm = Math.hypot(...vector) || 1
      result.push(vector.map(value => value / norm))
    })
    hidden.dispose()
  }
  return result
}

async function analyse(lines: string[], base: string, scan: boolean) {
  // Each worker handles just one request. Keep scan examples out of the text-PDF model.
  if (scan) examples.push(
    { field: 'request', text: 'Please give advance notice to the petitioner' },
    { field: 'request', text: 'The applicant asks this court to issue prior notice' },
    { field: 'request', text: 'Praying for prior notice before hearing the application' },
    { field: 'counsel', text: 'Counsel for applicant' },
    { field: 'counsel', text: 'Counsel for caveator' },
    { field: 'counsel', text: 'Advocate for the respondent' },
  )
  env.wasm.numThreads = 1
  env.wasm.wasmPaths = { wasm: new URL(wasm, self.location.href).href }
  async function asset(name: string) {
    const response = await fetch(new URL('minilm/' + name, base), { mode: 'same-origin', redirect: 'error' })
    if (!response.ok) throw Error('Model unavailable')
    return response
  }
  const [definition, config, bytes] = await Promise.all([
    asset('tokenizer.json').then(r => r.json()), asset('tokenizer_config.json').then(r => r.json()),
    asset('model_quantized.onnx').then(r => r.arrayBuffer()),
  ])
  const tokenizer = new Tokenizer(definition, config)
  const session = await InferenceSession.create(new Uint8Array(bytes), { executionProviders: ['wasm'] })
  const references = await encode(session, tokenizer, examples.map(row => row.text))
  const vectors = await encode(session, tokenizer, lines)
  const labels = vectors.flatMap((vector, index) => {
    const field = predict(vector, references, lines[index]!)
    return field ? [{ line: index + 1, field }] : []
  })
  return { labels }
}

self.onmessage = async ({ data }: MessageEvent<{ lines: string[], base: string, scan: boolean }>) => {
  try { self.postMessage(await analyse(data.lines, data.base, data.scan)) }
  catch { self.postMessage(null) }
}
