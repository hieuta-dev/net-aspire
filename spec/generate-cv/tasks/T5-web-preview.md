# T5: Preview and print

**Goal:** show the CV and save it as PDF.

**Needs:** T0. **Owns:** `pages/generate-cv/cv-preview.component.{ts,css,spec.ts}`, `styles.css`.

**Steps:**
- A CV sheet: name, headline, contact, summary, skills, experience, education, additional. Hide empty sections.
- `gaps` in a separate "Not found in your CV" tile marked `no-print`.
- When `generator` is `"mock"`, show a "Sample output" label.
- "Print / Save as PDF" button calls `window.print()`.
- Print rules in `styles.css`: hide `.sidebar`, `.top-row`, `.no-print`; force light colors even in dark mode; avoid page breaks inside an experience or education entry.
- Use interpolation only, never `innerHTML`.

**Tests:** sections render, empty sections hidden, mock label, button calls print.

**Done when:** build and tests pass, and print preview shows only the CV.
