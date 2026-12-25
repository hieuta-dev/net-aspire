# Generate CV by JD: overview

## Context

The Jobs page (`SPEC.md`) lists job descriptions. This feature lets a user upload their CV as a PDF, pick one of those jobs, and get a new CV tailored to it, shown on the page and printable to PDF.

## Decisions

| Topic | Decision | Status |
| --- | --- | --- |
| Output | On-page preview plus "Print / Save as PDF" | Confirmed |
| Generator | Claude API behind `ICvGenerator`; offline mock is the default | Assumed, change if wanted |
| Upload | PDF only, 5 MB maximum | Assumed, change if wanted |
| Storage | None: the file and the result are not saved or logged | Assumed |

## Flow

```
/generate-cv form (PDF + job)
  -> POST /api/cv/generate
  -> CvEndpoints: validate, look up the job
  -> ICvGenerator (Mock or Claude)
  -> GeneratedCv -> preview -> print
```

## Style

Keep it uniform with the Jobs page: standalone component, signals, `--app-*` colors from `styles.css`, flat tiles with 20px corners and 1rem gap, no borders or shadows, container queries, light and dark, component CSS under 4 kB. Form controls use Bootstrap classes, as in `pages/notification`.

## Tasks

| Task | File | Needs | Parallel |
| --- | --- | --- | --- |
| T0 Foundation | `tasks/T0-foundation.md` | Jobs work committed | no, first |
| T1 Mock generator | `tasks/T1-mock-generator.md` | T0 | yes |
| T2 Claude generator | `tasks/T2-claude-generator.md` | T0 | yes |
| T3 API endpoint | `tasks/T3-api-endpoint.md` | T0 | yes |
| T4 Form page | `tasks/T4-web-form.md` | T0 | yes |
| T5 Preview and print | `tasks/T5-web-preview.md` | T0 | yes |
| T6 Integration | `tasks/T6-integration.md` | T1 to T5 | no, last |

T1 to T5 edit no common file, and T0 leaves both apps compiling.

**Prerequisite:** the Jobs feature is uncommitted. Commit it before T0, or parallel branches will not contain it.
