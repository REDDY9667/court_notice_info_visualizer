# Notice Mitra · నోటీసు మిత్ర

A court notice reader for India, with English and Telugu guidance. Compare the hearing date with its source, follow a rescheduling across two notices or try an example with an unreadable date. All samples are fictional. This project is independent of the courts.

## Run

Use Node.js 24 and pnpm 11. Run `pnpm install --frozen-lockfile` and `pnpm dev`. Open the local address Vite prints. No server, account or API key is required. The language preference is saved on this device.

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
