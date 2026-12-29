# Court Notice Visualizer for India

**Product and engineering plan · Proposed pilot**

Help someone find or open a court notice, see exactly what it says about their case, and keep track of what changes. A reader should be able to answer “Which date concerns me, what is it for, and where does the notice say that?” on a phone.

**Recommendation.** Start with one type of English civil appearance notice in Chandigarh district courts. Keep the architecture ready for more courts and languages. Chandigarh is a proposed pilot, subject to a source check, local user interviews and a legal review. The first users are notice recipients. A small group of advocates and legal aid workers can help test the wording and edge cases.

**Development rules.** Follow [AGENTS.md](AGENTS.md) and the [Git workflow](GIT_WORKFLOW.md). Offer English and Telugu guidance from the first visitor-facing change. The proposed English limit applies to document recognition. Keep the original wording visible in either interface language. Leave sign-in, payments, identity checks and official record retrieval to the relevant government service.

## 1. What makes this useful

The official [eCourts app](https://services.ecourts.gov.in/App/apphelp.html) already offers case search, saved cases, refresh and cause lists. The opportunity is to help a person who starts with an unfamiliar document. Let them tap a date or instruction, check the exact words on the page, then see how a later entry affects their saved timeline.

Consider a fictional notice issued on **4 March**, listing an appearance on **18 March**. A later update lists **25 March**. Keep the first document intact, show both appearance dates with their sources, and ask the reader to check the change before replacing a reminder. The issue date never becomes a hearing. If a subsequent notice only says “within 10 days of service”, retain those words without computing a deadline.

## 2. Three ways in, one case history

| Entry | Pilot experience | Later, when supported |
|---|---|---|
| Read my notice | Open a PDF or image on the device. Read a short summary and timeline. Select a field to highlight its source. Correct or dismiss a suggestion. | Additional notice formats, reviewed translations and better handling of mixed scripts. |
| Find a public notice | Search permitted records by district, court, date range, case number or exact CNR where available. See coverage, last successful check and an official source link. | More approved sources, scheduled imports, saved searches and withdrawal updates. |
| Track my case | Save confirmed details privately. Check eCourts, record an update or open a second notice. Compare versions and set an optional reminder. | Automatic change detection where a permitted feed exists, then team access with explicit permissions. |

**How the three connect.** Use the CNR, the 16-character case identifier used by eCourts, when it is available. One case can have several notices. One notice can contain several dates. A cause list is a court's schedule for a particular day and should have its own source label.

Anyone can read a sample or open a private file without signing in. Start with fictional public search results and links to official sources. Let users preview the fields they choose to save on their device and clear them at any time. Warn people on shared devices before saving. A private upload or correction can never create a public result.

### Screens and navigation

| Screen | Visitor question | Main action |
|---|---|---|
| Home | I received a document. Where do I start and what stays private? | **Open a notice** or try a clearly fictional sample |
| Find notices | Which notices are covered and how recently were they checked? | **View original** from a filtered result |
| Notice reader | Who is addressed, what is stated, when and where? Which line proves it? | **Review details** beside the original page |
| My cases | Which dates need attention or a fresh check? | **Open case** from a list grouped by upcoming and unresolved events |
| Case timeline | What changed, who entered it and is a reminder affected? | **Review update** and confirm, correct or leave unresolved |
| Help and privacy | How can I verify, get help, report an error or delete my data? | **Open official source** or manage privacy |

Keep **Find notices**, **My cases**, **Help** and **Open a notice** in the header. The footer links to court coverage, official portals, privacy, terms and corrections. Identify the service as independent. Show the source and last check near each result. On a phone, open the source excerpt directly below the selected fact. Support keyboard navigation, text zoom, screen readers and status labels that work without colour. Use [WCAG 2.2 AA](https://www.w3.org/WAI/WCAG22/quickref/) as a design target.

## 3. Where the Indian data comes from

| Source | What we can plan around | Dependency or fallback |
|---|---|---|
| A user's copy | Read the document as supplied. Show the original language and page. | An upload establishes what the copy says. It cannot prove authenticity or the current court schedule. |
| [Chandigarh District Court](https://chandigarh.dcourts.gov.in/document/court-notices-publication/) and the [Punjab and Haryana High Court publication listing](https://www.highcourtchd.gov.in/?mod=district_notice) | The district court links to the High Court. The listing distinguishes district, order date and next date. Some titles include a case identifier. | Test the live route and current coverage. Confirm rights to index, store, display and refresh each field. A reliable feed and reuse permission remain unconfirmed. |
| [District and Taluka eCourts Services](https://services.ecourts.gov.in/ecourtindia_v6/) | The portal supports a 16-character alphanumeric CNR and alternative searches. Its public lookup includes a CAPTCHA. | Provide **Copy CNR** and **Open eCourts**. The user checks the record and enters an update. Do not automate the CAPTCHA. |
| Future authorised access | The [Department of Justice, p. 44](https://www.doj.gov.in/static/uploads/2026/04/b915aaee940e3b0ebd8315afe2b7945c.pdf#page=44) describes API sharing with government departments. [PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1848425) describes departmental credentials. | Request documented access and usage terms for this specific product. Budget time separately. Do not assume a commercial bulk API, notice feed or countrywide coverage. |

**Week-one decision.** For each official source, record its owner, data categories, permitted uses, refresh limits, correction route and retention terms. Check availability across several days. If reuse is unresolved, ship an official source directory and a clearly labelled sample search. Public search over real records remains a pending milestone. A directory alone does not satisfy that milestone.

**Tracking without a feed.** Show “Last checked by you” with the actual date. The user can request a reminder to check the portal. Until a permitted update arrives or the user records one, the website cannot know that the court has changed a date. Keep that limitation beside the reminder settings.

For permitted records, start with human-reviewed imports. Map fields into a staging table, validate court and dates, deduplicate by source record and version, review exceptions and publish minimal metadata with the original link. For every new import, check for duplicates, changes, broken links and removals. A failed import must display “Last checked on …” and a stale warning. A missing row alone does not mean a hearing was cancelled. A zero-result screen should say “No match in our covered records” and offer official search.

## 4. How the reader and timeline work

1. **Open locally.** Support text PDFs, scanned PDFs and JPG/PNG photos. Validate size, type, dimensions and page count. Offer rotate, crop, retake, cancel and a clear message for encrypted or unsupported files.
2. **Read each page.** Get embedded PDF text and its location. Render pages with missing or unusable text as images and apply optical character recognition (OCR). Keep page coordinates through rotation and scaling. Report unreadable or skipped pages visibly.
3. **Identify facts.** Match a known form and its nearby labels. Extract the court, case reference, CNR if printed, recipient role, notice type, issue date, listed appearance, time, venue and explicit instructions. Keep each instruction tied to its stated recipient. Never infer that the uploader is the defendant.
4. **Check the meaning.** Classify dates by purpose. Keep “next date” as written if its purpose is unclear. Distinguish an order, publication, service, appearance, deadline and reminder. Flag ambiguous dates, multiple venues, poor OCR, missing text, relative periods or conflicting entries. Leave unresolved values blank and show the exact passage.
5. **Explain and verify.** Use reviewed templates such as “The notice lists an appearance on [date].” Link every generated fact to a page, text span and highlight. Preserve original text beside any user correction. Show “Not found in the pages read” for missing details. Avoid legal strategy, predictions, generated filings or claims of valid service.
6. **Save selectively.** Preview the fields to save. Keep the original and text spans in memory by default. Store only user-selected structured data and a page reference. After the session, ask the user to reopen the same file for source highlighting, checking its fingerprint locally. A mismatch opens a separate review.
7. **Compare updates.** Match by confirmed CNR within the correct court context. Without one, require court, establishment, case type, number, year and explicit user confirmation. Never merge by name alone. Append each new observation with origin and check time. Mark conflicting dates as unresolved. Preserve both records and pause affected reminders until reviewed.
8. **Remind carefully.** Start with an optional calendar export for confirmed dates. Show Indian local time and never invent a hearing time. Keep names, case numbers and allegations out of the event. On a change, tell the user to update any existing calendar entry manually. If a managed reminder service is added later, recheck the event version before sending.

### What happens on a change

The reminder column describes a future managed service. The initial reader can flag a change when reopened but cannot control a calendar file after export.

| New information | Timeline behaviour | Reminder behaviour |
|---|---|---|
| Same notice imported twice | Keep one record and its last check time | No duplicate |
| Later notice lists a different date | Display old and new side by side, with evidence | Pause the old schedule and show a review alert immediately |
| User confirms a rescheduling | Keep the old entry labelled replaced | Cancel old jobs and offer a reminder on the new date |
| Court portal unavailable | Preserve saved information with a visible stale state | Make no claim that a date was reconfirmed |
| Public item withdrawn or flagged sensitive | Hide it from public results promptly and queue review | Recheck the linked event privately without disclosing the removed content |

## 5. Technology choices

| Layer | Proposed tools | Why |
|---|---|---|
| Mobile-first web application | Next.js, React and TypeScript | One responsive interface for the reader, search and private timeline. Use semantic HTML for dates and lists. |
| Document viewer | [PDF.js](https://mozilla.github.io/pdf.js/) with a positioned highlight layer | Render the original page and show the exact source of each detail. |
| Image recognition | [Tesseract.js](https://github.com/naptha/tesseract.js) in a Web Worker, with locally hosted language assets | Read scanned page images on the device. Render PDFs before OCR. Benchmark on low-end Android phones. |
| Extraction | TypeScript rules per form, a validation schema such as Zod, and reviewed explanation templates | Test every rule against known examples. A generative model is optional and outside the first release. |
| On-device case list | IndexedDB for opt-in saving, calendar file export for reminders | Review selected facts without requiring an account. Provide a clear-device option. |
| Optional backend after approval | Next.js server routes, PostgreSQL and a separate worker | Handle approved publications and, if authorised separately, managed reminders. Keep public records isolated from private data. |
| Deployment and testing | Managed hosting and database in an appropriate region, separate test and production environments, Vitest, Playwright and CI | Test parsing, access controls, imports and mobile workflows before release. Choose the hosting region after checking contractual and legal requirements. |

**First release.** Private file → browser reader → user reviews facts → opt-in device storage → optional calendar export. Official links open the government service. Use fictional records to exercise search.

**Possible later services.** Approved publication → staging and review → restricted public index → user saves a private reference. Confirmed event → reminder queue → delivery check. The public importer has no read access to private cases.

### Records and optional future service operations

| Record | Important fields |
|---|---|
| Source and publication version | Origin URL, coverage, permissions, source ID, court, date labels, checked time, version, review status and withdrawal flag |
| Private case | Owner, user label, court, optional CNR or scoped case reference, last user check |
| Observation | Case ID, event type, value, source type, page, observed time, review state, superseded ID and optional user correction |
| Reminder | Owner, event version, scheduled time, channel, opt-in, deduplication key and delivery state |

Keep the browser reader independent of the server. Server operations cover publication search, saving a case, adding observations, resolving changes, scheduling or cancelling reminders, and exporting or deleting private data. Use opaque identifiers in page URLs. Keep sensitive search terms out of URLs, logs and analytics. Check ownership for every private read and write.

## 6. Privacy, accuracy and operations

- **Separate public access from permission to reuse.** Before indexing real notices, check source terms and applicable court restrictions with Indian counsel. See [Chandigarh court policies](https://chandigarh.dcourts.gov.in/website-policies/) and the [High Court disclaimer](https://www.highcourtchd.gov.in/?mod=disclaimer). Exclude restricted, sealed, minor-related and sensitive categories from the pilot. Skip unclear records. Omit names, full text, addresses and phone numbers from public search. Provide a report and removal process.
- **Minimise private data.** Explain storage before save, support deletion and export, and specify retention for active records, jobs, logs and backups. Review applicability and commencement dates under [MeitY's DPDP Act notification](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf#page=2) and [DPDP Rules](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf#page=24), including subsequent changes, before launch.
- **Protect the reader.** Disable active document content, bound memory and processing time, isolate parsing, update dependencies and exclude third-party tracking scripts from the reader. Test that raw files, recognised text and page images do not leave the device. If server processing becomes necessary, obtain separate consent and add isolation, validation, scanning and automatic deletion. Use [OWASP file handling guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).
- **Protect accounts.** Encrypt in transit and at rest, use least privilege, log administrative changes without notice text, and test one user attempting to access another user's records. Follow [OWASP authorisation guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).
- **Plan for failures.** Assign an operator to review source outages, withdrawals, parser regressions and failed reminders. Allow per-source publishing and per-format extraction to be switched off independently. Keep the original accessible to its owner during review.

## 7. Delivery plan

**Planning estimate.** Eight to ten weeks for a limited pilot with two full-time developers, part-time product design and QA, and a local legal reviewer. This assumes one document language, English and Telugu interface guidance, a narrow set of forms and no wait for integrations. Permissions and court onboarding have a separate timeline.

| When | Work and ownership | Demonstration before moving on |
|---|---|---|
| Week 1 | Product lead and reviewer interview five recipients and two advocates, verify sources and start permission requests. Engineers build a sample set. | Choose one form, agree on field meanings and document what can be indexed. |
| Week 2 | Designer and frontend engineer test the reader with fictional documents. Backend engineer designs case and source separation. | A phone user can find the appearance date and point to its exact wording. |
| Weeks 3–4 | Build PDF rendering, OCR, rule extraction, uncertainty states and source highlights. | Test a clean PDF, blurred photo, mixed PDF, ambiguous date and wrong recipient. |
| Weeks 5–6 | Build sample search, official links, opt-in device storage and the private timeline. | A sample search result and a local fictional file can lead to the same confirmed case. No private fields appear in public search. |
| Weeks 7–8 | Add manual eCourts checks, comparison, calendar export and deletion. | A changed hearing prompts review and explains how to replace a previous calendar entry. |
| Weeks 9–10 | Run an invited pilot, independent review and accessibility checks. Fix failures and retest. | Decide which sources and formats meet the release criteria. Keep unapproved search content in sample mode. |

**Budget method.** Allow 16–20 developer-weeks plus design, testing and legal review. Add hosting, database, backups, authentication, message delivery, approved data fees and manual review time. Measure cost per reviewed notice and confirmed case in the pilot. If a connector is delayed, use the remaining engineering time to improve reader accuracy and manual tracking.

### Proposed release criteria

These are targets to test, not measured results.

- Assemble at least 100 permitted, redacted or synthetic examples. Reserve 40 unseen examples, split by source document to avoid near duplicates. Include multiple dates, uncertain scans, unsupported forms, duplicates, changed schedules and missing CNRs. Test representative real forms with permission before expanding beyond a demo.
- In the held-out set, require every displayed extracted fact to link to its source, zero invented dates or unsupported instructions, and zero wrong dates offered for scheduling. Count missed dates and referrals for review separately. Aim to identify at least 90% of explicit appearance dates on supported, legible forms. Expand evaluation before scaling.
- At least 8 of 10 new pilot users should locate and verify the correct date or recognise that the date is unclear within one minute, without coaching.
- Test clearing of saved data, keyboard use, phone and desktop layouts and both languages. Check that no private file leaves the device or appears in public search. Before any managed reminder service launches, test access isolation, deletion, stale records, duplicate jobs and date changes during delivery.
- Publish live search only for reviewed sources with current permission, coverage labels, withdrawal handling and a working official link. Offer automated monitoring only after validating the feed, reliability, change semantics and the right to send updates.

## 8. First milestone

Build one end-to-end example with three fictional inputs. Use a legible notice with two date types, a later notice moving the hearing and an unclear scan. Demonstrate finding the first notice, opening it privately, highlighting the date, saving the case, comparing the replacement and holding the uncertain date for review. Test that flow with real people before expanding to Hindi, more districts, High Courts, the Supreme Court or advocate workspaces.
