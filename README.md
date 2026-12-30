# Notice Mitra · నోటీసు మిత్ర

A court notice reader for India, with English and Telugu guidance. Compare the hearing date with its source, follow a rescheduling across two notices or try an example with an unreadable date. All samples are fictional. This project is independent of the courts.

## Open a notice

Choose **Open notice PDF** to read an unlocked, text-based PDF of up to 10 MB and 20 pages. PDF.js runs on the device. No PDF, file name or extracted text is sent to a server by the app. Choosing another file, clearing the reader or refreshing discards the previous selection. Only the language preference is stored.

English label matching suggests details using the exact wording of the document. Select any line in the text view to label, relabel or remove a detail. The timeline follows document order for imported files. The text view can lose layout and reading order. Use **View PDF page** and check the complete original, especially if there are several dates or unreadable pages. Scans and handwriting need a text version. A missing field does not mean the information is absent. The reader never verifies authenticity, calculates deadlines or retrieves live court records.

## Run

Use Node.js 24 and pnpm 11. Run `pnpm install --frozen-lockfile` and `pnpm dev`. Open the local address Vite prints. No backend, account or API key is required. The language preference is saved on this device.

## Optional on-device AI

On a compatible browser with the [Prompt API](https://developer.chrome.com/docs/ai/prompt-api), open an English PDF, select the target page and use the AI action under Key details. If the model needs a download, the button says so. The feature requires a secure context such as HTTPS or localhost. There is no cloud fallback and no API key.

The model receives only the current page as numbered lines after a click. It can return a category and line number. The reader uses the exact source line, skips unknown categories and invalid references, protects existing labels and marks suggestions for review. AI dates stay under “Date to check”. Labels can be wrong or incomplete. Change them by selecting a line, or remove all AI suggestions. Pages over 120 lines or 6,000 characters use the standard reader. Test fixtures simulate the model interface to verify the handling of invalid output and unavailable models independently of device support.

## Test and build

Install a test browser with `pnpm exec playwright install chromium` or prefix each test command with `USE_CHROME=1` to use an installed Chrome browser.

```sh
pnpm test
pnpm build
TEST_PREVIEW=1 pnpm test
pnpm preview
```

The Playwright tests use port 5194. Check phone and desktop widths, English and Telugu, keyboard operation, changing sample, source highlighting, page controls and closing the enlarged notice with Escape. Use fictional inputs only.

## Publish

Follow the [project rules](AGENTS.md) and [Git workflow](GIT_WORKFLOW.md). Build a clean checkout of merged main with the locked dependencies and publish only the contents of `dist/` on an HTTPS static host. Check the reader again in each language on the live site. A deployment target has yet to be selected.

See the [development plan](DEVELOPMENT_PLAN.md) for the broader proposed pilot and [illustration notes](ILLUSTRATION.md) for artwork provenance. Use [eCourts Services](https://services.ecourts.gov.in/ecourtindia_v6/) to check the official case record.
