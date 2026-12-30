# Notice Mitra · నోటీసు మిత్ర

A court notice reader for India, with English and Telugu guidance. Compare the hearing date with its source, follow a rescheduling across two notices or try an example with an unreadable date. All samples are fictional. This project is independent of the courts.

## Try the bilingual AI sample

After setup, select **Try AI sample** or open `/?sample=ai#reader`. The reader opens the [fictional summons](public/fictional-summons.pdf) through PDF.js, extracts explicit fields and runs the local model on the page. No model results are saved. Compare the marked suggestions with the PDF text, switch languages in the reader and select **Timeline**. Telugu display translations for this example were prepared in advance and matched against exact source quotes after classification. They are never used as model inputs. Personal PDFs retain their source wording in either language.

[English view](docs/ai-reader-en.png) · [తెలుగు](docs/ai-reader-te.png)

## Open a notice

Choose **Open notice PDF** to read an unlocked text or scanned PDF of up to 25 MB and 20 pages. PDF.js runs on the device. No PDF, file name or extracted text is sent to a server by the app. Choosing another file, clearing the reader or refreshing discards the previous selection. Only the language preference is stored.

English label matching suggests details using the exact wording of the document. Select any line in the text view to label, relabel or remove a detail. The timeline follows document order for imported files. The text view can lose layout and reading order. Use **View PDF page** and check the complete original, especially if there are several dates or unreadable pages. Handwriting is unreliable. A missing field does not mean the information is absent. The reader never verifies authenticity, calculates deadlines or retrieves live court records.

## Scanned documents

Pages with images and little or no selectable text are rendered one at a time at up to 2400 pixels on the longer side. [Tesseract.js](https://github.com/naptha/tesseract.js) recognises printed English and Telugu. The dev and build scripts copy the pinned worker, WebAssembly cores and language data to the app origin. OCR loads about 8 MB of assets on demand. Cancelling stops the recognition job.

Select **Original notice** on a scanned page to check a detail against its highlighted image region. Dotted underlines indicate low OCR confidence. High-confidence text can still be wrong. Review all pages, especially rotated, blurry or multi-column pages. Text hidden inside images on pages with a substantial text layer may be missed.

## Run

Use Node.js 24 and pnpm 11. Run `pnpm install --frozen-lockfile`, `pnpm ai:setup` and `pnpm dev`. Open the local address Vite prints. No backend, account or API key is required. The language preference is saved on this device.

## Optional on-device AI

Run `pnpm ai:setup` before starting development. Production builds run this setup automatically. The script downloads and checks the pinned [MiniLM model and tokenizer](https://huggingface.co/Xenova/all-MiniLM-L6-v2) against SHA-256 digests. These assets are ignored by Git. Vite includes them in the build. The first analysis can load about 38 MB of same-origin assets including WebAssembly. No document text is sent to a remote inference service.

Open an English PDF and use **Suggest labels with AI** on the target page. If the browser already has a working [Prompt API](https://developer.chrome.com/docs/ai/prompt-api) model, the reader can use that model. Otherwise MiniLM runs inside a dedicated worker. It compares each line to example phrases using sentence embeddings and skips weak or ambiguous matches. Cancelling, changing the page or clearing the PDF terminates the worker. The similarity thresholds are heuristics, not calibrated probabilities.

Without the setup step, the browser-only path may offer a model download, or the standard PDF reader and manual labels remain available. Serve over localhost or HTTPS.

The model receives only the current page as numbered lines after a click. It can return a category and line number. The reader uses the exact source line, skips unknown categories and invalid references, protects existing labels and marks suggestions for review. AI dates stay under “Date to check”. Labels can be wrong or incomplete. Change them by selecting a line, or remove all AI suggestions. Pages over 120 lines or 6,000 characters use the standard reader. Tests run MiniLM on fictional PDFs and separately simulate the browser model interface to verify rejection of invalid output.

## Test and build

Install a test browser with `pnpm exec playwright install chromium` or prefix each test command with `USE_CHROME=1` to use an installed Chrome browser.

```sh
pnpm test --workers=2 --grep-invert 'no model'
NOTICE_AI=browser pnpm test -g 'no model'
pnpm build
TEST_PREVIEW=1 pnpm test --workers=2 --grep-invert 'no model'
pnpm preview
```

The Playwright tests use port 5194. Check phone and desktop widths, English and Telugu, keyboard operation, changing sample, source highlighting, page controls and closing the enlarged notice with Escape. Use fictional inputs only.

## Publish

Follow the [project rules](AGENTS.md) and [Git workflow](GIT_WORKFLOW.md). Build a clean checkout with the locked dependencies using `pnpm build` and publish only the contents of `dist/` on an HTTPS static host. The connected Vercel project builds from Git. Check the reader again in each language on the live site. For a browser-only build without downloading the model, use `NOTICE_AI=browser pnpm build`.

See the [development plan](DEVELOPMENT_PLAN.md) for the broader proposed pilot and [illustration notes](ILLUSTRATION.md) for artwork provenance. Use [eCourts Services](https://services.ecourts.gov.in/ecourtindia_v6/) to check the official case record.
