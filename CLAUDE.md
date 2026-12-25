# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

.NET (from the repo root, .NET 10 SDK):

```bash
dotnet build src/MyApp.sln
dotnet build src/MyApp.ApiService                              # API only; needs no Aspire CLI
dotnet run --project src/MyApp.AppHost                         # whole app plus Aspire dashboard
dotnet run --project src/MyApp.ApiService --launch-profile http # API alone on http://localhost:5499
```

Building the AppHost needs the Aspire CLI bundle. Without an installed CLI the build tries to set it up itself, which can time out after 120 s (error `ASPIRE009`). That is an environment problem, not a code error.

Angular (from `src/MyApp.Angular`). Angular 22 needs Node `^22.22.3`, `^24.15.0` or `>=26`. Run `npm ci` first.

```bash
npm start                                  # dev server on 127.0.0.1:4200 with the API proxy
npm run build                              # output in dist/
npm test -- --watch=false                  # Vitest, through `ng test`
npm test -- --watch=false --include src/app/app.spec.ts --filter "navigation"  # single test
```

There are no .NET test projects and no lint script. Prettier settings are in `.prettierrc`.

Docker images are built with the repo root as context, e.g. `docker build -f infra/docker/Backend.Dockerfile .`.

## Architecture

A .NET Aspire solution used to demonstrate DI-based design patterns, with an Angular UI.

- `src/MyApp.AppHost/AppHost.cs` is the composition root. It registers `apiservice` (health check on `/health`) and `angularfrontend` (`npm start`), and passes the API's URL to the frontend as `API_SERVICE_URL`.
- `src/MyApp.ServiceDefaults` adds OpenTelemetry, health checks, service discovery and HTTP resilience. `/health` and `/alive` are mapped only in Development.
- `src/MyApp.ApiService` is a minimal API. `Program.cs` holds the DI registrations and `Endpoints/` holds one `Map...Endpoints` extension per area.
- `src/MyApp.Angular` is an independent app of standalone, lazy-loaded page components using signals and relative API URLs. It has no .NET project reference and is not in the solution.

### The pattern demos

Each demo is a slice across both apps: a service under `Services/`, a registration in `Program.cs`, a GET endpoint returning a string, a page in `src/app/pages/`, a route in `app.routes.ts`, a nav link in `app.html`, and a proxy entry.

All three build on `INotificationServices`, registered twice as keyed services (`"Email"`, `"Sms"`):

- `/notify` resolves the keyed service directly.
- `/patterns/factory` goes through `NotificationFactory`.
- `/patterns/decorator` wraps the Email service in `DecoratorNotificationService`.

### Jobs page

`GET /api/jobs` returns a JSON array of `JobDescription` objects, newest first, from the singleton `InMemoryJobDescriptionService` (12 fictional jobs). `pages/jobs/` shows them in a read-only bento grid. Tile size comes from position and repeats every 12 (`jobs.component.css`, container queries), so any multiple of 12 leaves no gaps.

### Generate CV page

`pages/generate-cv/` takes a PDF (5 MB at most) and a job, posts them as `multipart/form-data` to `POST /api/cv/generate`, and shows the result in `app-cv-preview`, which prints through the `@media print` rules in `styles.css`. The specification is in `spec/generate-cv/`.

`Endpoints/CvEndpoints.cs` validates the upload (400), looks up the job (404) and calls the registered `ICvGenerator` from `Services/Cv/`; a rejected document returns 422 and a failed generation 502. Errors are JSON strings. `spec/generate-cv/contract.md` has the exact shapes and messages.

`Cv:Generator` is `Mock` (default, offline, does not read the PDF) or `Claude`, ignoring case. Claude mode sends the CV to Anthropic and needs `ANTHROPIC_API_KEY`, e.g. `Cv__Generator=Claude`. It has not yet been run against the real API.

### Theme

`ThemeService` sets `data-bs-theme` on `<html>` and saves the choice in `localStorage`; light is the default. `index.html` applies a saved dark theme before first paint. Colors are the `--app-*` variables in `styles.css`; use them instead of fixed colors.

### Endpoint specification

| Endpoint | Query | Success body |
| --- | --- | --- |
| `GET /notify` | `message`, optional `type` | `"Mock email notification sent: <message>"` or `"Mock SMS notification sent: <message>"` |
| `GET /patterns/factory` | `message`, optional `type` | same as `/notify` |
| `GET /patterns/decorator` | `message` | `"[Decorator] Mock email notification sent: <message>"` |

- A missing or blank `message` returns 400.
- Bodies, including the 400 message, are JSON strings (`application/json`), quotes included.
- `type` is matched against `Sms` ignoring case. Anything else, or no value, means Email.
- Service methods are async all the way: pass the `CancellationToken` on, and do not block with `.Result` or `.Wait()`.

### GitHub workflows

Both use `anthropics/claude-code-action@v1` with the `CLAUDE_CODE_OAUTH_TOKEN` repository secret.

- `claude-code-review.yml` runs on each pull request when it is opened, pushed to, reopened or marked ready. It runs the `code-review` plugin and may post inline comments. A passing check only means the job ran: it has passed with no comments on a PR that contained bugs.
- `claude.yml` runs when `@claude` appears in an issue, a PR comment or a review.

Neither builds nor tests the code, and no other CI exists. Run the build and Angular tests locally before merging.

The repository (`hieuta-dev/net-aspire`) is public. The default branch is `master`.

### API proxy

The browser never calls the API directly, so there is no CORS setup. `proxy.conf.cjs` forwards a fixed list of paths to `API_SERVICE_URL`, falling back to the Aspire service variable and then `localhost:5499`. New endpoints go under `/api`, which is already in the list and cannot collide with a page route. A path outside `/api` must be added to the list.

## Known gaps

Bugs merged in PR #2, where the code departs from the specification above:

- `NotificationFactory` matches only the exact string `SMS`, so the Factory page (which sends `Sms`) gets Email.
- `DecoratorNotificationService` blocks on `.Result` and does not pass on the `CancellationToken`.

Other gaps:

- The Notification, Decorator and Factory pages read responses with `responseType: 'text'`, so results show with surrounding quotes.
- The Weather page and `MyApp.ApiService.http` call `GET /weatherforecast`, but the API does not map it.
- `/patterns/decorator` and `/patterns/factory` are both Angular routes and proxied API paths. Opening or refreshing those URLs reaches the API (400, no `message`) instead of the page.
- `Frontend.Dockerfile` runs `ng serve` without `--proxy-config`, so API calls do not work in that container.
- `artifacts/backend-publish/` is committed build output. Do not edit it.

## Copilot instructions

`.github/copilot-instructions.md` was written for a Blazor-to-Angular migration and is partly out of date: it refers to `src/MyApp.Web` (which does not exist) and to a Redis resource (the AppHost references the package but registers no Redis). Check claims there against the code. Its rules that still apply:

- Keep the API resource named `apiservice`, and keep `MapDefaultEndpoints()`, health checks, service discovery and telemetry.
- Keep endpoint contracts unchanged unless the task requires a change.
- Keep the Angular app independent of the ASP.NET projects, using standalone components.
