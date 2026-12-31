# Notice Mitra · నోటీసు మిత్ర

A court notice reader for India, with English and Telugu guidance. Compare the hearing date with its source, follow a rescheduling across two notices or try an example with an unreadable date. All samples are fictional. This project is independent of the courts.

## Try the bilingual AI sample

After setup, select **Try AI sample** or open `/?sample=ai#reader`. The reader opens the [fictional summons](public/fictional-summons.pdf) through PDF.js, extracts explicit fields and runs the local model on the page. No model results are saved. Compare the marked suggestions with the PDF text, switch languages in the reader and select **Timeline**. Telugu display translations for this example were prepared in advance and matched against exact source quotes after classification. They are never used as model inputs. Personal PDFs keep names and source quotations in the original language.

[English view](docs/ai-reader-en.png) · [తెలుగు](docs/ai-reader-te.png)

## Open a notice

Choose **Open notice PDF** to read an unlocked text or scanned PDF of up to 25 MB and 20 pages. PDF.js runs on the device. No PDF, file name or extracted text is sent to a server by the app. Choosing another file, clearing the reader or refreshing discards the previous selection. Only the language preference is stored.

The reader matches printed labels to details. Select any line in the text view to label, relabel or remove a detail. The timeline follows document order unless all dates in a scanned notice can be ordered chronologically. The text view can lose layout and reading order. Use **View PDF page** and check the complete original, especially if there are several dates or unreadable pages. Handwriting is unreliable. A missing field does not mean the information is absent. The reader never verifies authenticity, calculates deadlines or retrieves live court records.

## Plain-language summaries

Open **Try a sample** and choose a show-cause notice, witness summons, summons to produce documents, mediation notice or Lok Adalat notice. **In brief** links each explanation to the printed wording. Select a page link to reveal its line and select the corresponding detail. Switch language to read the explanation in Telugu. Names and source quotations retain their original spelling.

Both text PDFs and scans use the same heading and date checks. The reader distinguishes labelled session, appearance, revised hearing and reply dates. An explicit reply period stays relative to its printed trigger. The reader never assumes a date of receipt. With conflicting dates, unsupported wording or low OCR confidence, review the original. The summary is partial and does not establish case status or provide legal advice.

The optional local AI compares English lines with example phrases. A supported line can add a short bilingual sentence about an instruction. The app chooses the wording from templates, checks the source and updates the summary after suggestions are removed or relabelled. A model cannot invent free-form text. User-added source labels appear as manual entries. The reader does not translate every sentence in a PDF.

The short explanations draw on the [Code of Civil Procedure](https://www.indiacode.nic.in/bitstream/123456789/13813/1/the_code_of_civil_procedure%2C_1908.pdf), [NALSA's guide to Lok Adalats](https://nalsa.gov.in/lok-adalats/) and [Delhi High Court's mediation rules](https://delhihighcourt.nic.in/files/2026-04/notifications-and-practice-directions/mediation_rules.pdf). No case data is requested from these sites.

## Scanned documents

Pages with images and little or no selectable text are rendered one at a time at up to 2400 pixels on the longer side. [Tesseract.js](https://github.com/naptha/tesseract.js) recognises printed English and Telugu. The dev and build scripts copy the pinned worker, WebAssembly cores and language data to the app origin. OCR loads about 8 MB of assets on demand. Cancelling stops the recognition job.

Switch between **English** and **తెలుగు** to see labels, recognised dates and supported summaries. The reader checks for common English and Telugu headings and selected English caveat formats. It can compare individual plot areas in square yards and separate printed filing dates from agreements, transactions and hearings. The timeline interprets numeric dates in day-month-year order and can group repeated mentions. This is a partial summary. Always compare the original dates, names and units.

Select **Original notice** on a scanned page to check a detail against its highlighted image region. Dotted underlines indicate low OCR confidence. High-confidence text can still be wrong. Review all pages, especially rotated, blurry or multi-column pages. Text hidden inside images on pages with a substantial text layer may be missed.

## Run

Use Node.js 24 and pnpm 11. Run `pnpm install --frozen-lockfile`, `pnpm ai:setup` and `pnpm dev`. Open the local address Vite prints. No backend, account or API key is required. The language preference is saved on this device.

## Optional on-device AI

Run `pnpm ai:setup` before starting development. Production builds run this setup automatically. The script downloads and checks the pinned [MiniLM model and tokenizer](https://huggingface.co/Xenova/all-MiniLM-L6-v2) against SHA-256 digests. These assets are ignored by Git. Vite includes them in the build. The first analysis can load about 38 MB of same-origin assets including WebAssembly. No document text is sent to a remote inference service.

For a PDF containing scans, choose **Analyse scanned pages with AI**. MiniLM checks up to 16 candidate English lines per page, each at most 300 characters long, across scanned and selectable pages. It can suggest a request for prior notice, a counsel reference, instructions, a room, a case reference or a notice type. The category must also match the words on the source line. OCR and the bilingual template run independently of this step. Telugu-only scans have OCR, recognised headings and manual labelling.

For a text PDF, use **Suggest labels with AI** on the target page. If the browser already has a working [Prompt API](https://developer.chrome.com/docs/ai/prompt-api) model, the reader can use that model. Otherwise MiniLM runs inside a dedicated worker. It compares each line to example phrases using sentence embeddings and skips weak or ambiguous matches. Cancelling or clearing the PDF terminates the worker. Changing the page also cancels single-page analysis. The similarity thresholds are heuristic.

Without the setup step, the browser-only path may offer a model download, or the standard PDF reader and manual labels remain available. Serve over localhost or HTTPS.

After a click, the model receives the selected lines for a scan or the current page for a text PDF. It can return a category and line number. The reader uses the exact source line, skips unknown categories and invalid references, protects existing labels and marks suggestions for review. AI dates stay under “Date to check”. Labels can be wrong or incomplete. Change them by selecting a line, or remove all AI suggestions. Single-page analysis skips pages over 120 lines or 6,000 characters. Tests run MiniLM on fictional PDFs and separately simulate the browser model interface to verify rejection of invalid output.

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
