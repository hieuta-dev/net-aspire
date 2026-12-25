# T4: Form page

**Goal:** the `/generate-cv` page.

**Needs:** T0. **Owns:** `pages/generate-cv/generate-cv.component.{ts,css,spec.ts}`, `app.routes.ts`, `app.html`, `app.spec.ts`.

**Steps:**
- Lazy route `generate-cv` above `**`; nav link "Generate CV" after Jobs. `/api` is already proxied.
- Form: PDF input (`accept=".pdf,application/pdf"`), job `<select>` filled from `GET /api/jobs` as "title, company", Generate button.
- Check type and the 5 MB limit before sending. Post `FormData`; do not set `Content-Type` by hand.
- States: loading jobs, jobs failed or empty, generating (button disabled), server error (show the string body, else a general message).
- Note under the file input: "In AI mode your CV is sent to Anthropic. This app does not store it."
- Show the result with `<app-cv-preview [cv]="result()" />`. Clear it on a new submit.
- Mark the form `no-print`.

**Tests:** options from jobs, button disabled until valid, wrong type and too large rejected, `FormData` contents, error shown, nav link present.

**Done when:** `npm run build` and `npm test -- --watch=false` pass.
