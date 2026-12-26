# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

.NET (from the repo root, .NET 10 SDK):

```bash
dotnet build src/MyApp.sln
dotnet build src/MyApp.ApiService                              # API only; needs no Aspire CLI
dotnet run --project src/MyApp.AppHost                         # whole app plus Aspire dashboard; needs Docker
dotnet run --project src/MyApp.ApiService --launch-profile http # API alone on http://localhost:5499; needs ConnectionStrings__jobsdb
dotnet test src/MyApp.ApiService.Tests                         # needs Docker (Testcontainers starts PostgreSQL)
# new migration, from src/MyApp.ApiService (needs a connection string but does not connect):
ConnectionStrings__jobsdb="Host=localhost;Database=jobsdb" \
  dotnet ef migrations add <Name> --output-dir Services/Jobs/Data/Migrations
```

**No Docker?** Set `Jobs:Storage=Memory` (`Jobs__Storage=Memory`) to keep the jobs in the API process with the EF Core in-memory provider: no PostgreSQL, no connection string, data lost on exit. Use `dotnet run --project src/MyApp.AppHost -- --Jobs:Storage=Memory` (the AppHost then starts no database) or `Jobs__Storage=Memory dotnet run --project src/MyApp.ApiService --launch-profile http`. New jobs get ids from 13, not 101. Default is `Postgres`; any other value stops the API at startup. The .NET tests in `MemoryStorageTests` need no Docker; the others do.

The AppHost runs two backing services in Docker by default: PostgreSQL (`postgres`, database `jobsdb`, with a data volume) and Redis (`redis`). Each can instead use an existing instance: set `ConnectionStrings__jobsdb` and/or `ConnectionStrings__redis` for the AppHost (environment variable, or `dotnet user-secrets set ConnectionStrings:jobsdb "<value>" --project src/MyApp.AppHost` for strings with a password). The AppHost then starts no container for that service and passes the string to `apiservice`; the two are independent. An existing PostgreSQL must let the user create tables, because the API migrates at startup. `Jobs:Storage=Memory` wins for PostgreSQL and also skips the Redis container unless `ConnectionStrings__redis` is set. The API has no Redis client yet: it only receives the string.

Aspire generates the PostgreSQL container password for the `postgres` container. Aspire generates the password and keeps it in the AppHost user secrets; if those are lost, the old volume rejects the new password and must be deleted. The API alone, and the backend container, need `ConnectionStrings__jobsdb` set to a PostgreSQL connection string. Never commit one with a password.

Building the AppHost needs the Aspire CLI bundle. Without an installed CLI the build tries to set it up itself, which can time out after 120 s (error `ASPIRE009`). That is an environment problem, not a code error.

Angular (from `src/MyApp.Angular`). Angular 22 needs Node `^22.22.3`, `^24.15.0` or `>=26`. Run `npm ci` first.

```bash
npm start                                  # dev server on 127.0.0.1:4200 with the API proxy
npm run build                              # output in dist/
npm test -- --watch=false                  # Vitest, through `ng test`
npm test -- --watch=false --include src/app/app.spec.ts --filter "navigation"  # single test
```

`src/MyApp.ApiService.Tests` (xUnit) is the only .NET test project. It runs against a real PostgreSQL container, not the EF Core in-memory provider. There is no lint script. Prettier settings are in `.prettierrc`.

Docker images are built with the repo root as context, e.g. `docker build -f infra/docker/Backend.Dockerfile .`.

## Architecture

A .NET Aspire solution used to demonstrate DI-based design patterns, with an Angular UI.

- `src/MyApp.AppHost/AppHost.cs` is the composition root. It registers `redis`, `postgres` (data volume) with the database `jobsdb`, `apiservice` (health check on `/health`, waits for `jobsdb`) and `angularfrontend` (`npm start`), and passes the API's URL to the frontend as `API_SERVICE_URL`.
- `src/MyApp.ServiceDefaults` adds OpenTelemetry, health checks, service discovery and HTTP resilience. `/health` and `/alive` are mapped only in Development.
- `src/MyApp.ApiService` is a minimal API. `Program.cs` holds the DI registrations and `Endpoints/` holds one `Map...Endpoints` extension per area.
- `src/MyApp.Angular` is an independent app of standalone, lazy-loaded page components using signals and relative API URLs. It has no .NET project reference and is not in the solution.

### The pattern demos

The demos are API-only: a service under `Services/`, a registration in `Program.cs` and a GET endpoint returning a string. They have no Angular page and no proxy entry; call the API directly.

All three build on `INotificationServices`, registered twice as keyed services (`"Email"`, `"Sms"`):

- `/notify` resolves the keyed service directly.
- `/patterns/factory` goes through `NotificationFactory`.
- `/patterns/decorator` wraps the Email service in `DecoratorNotificationService`.

### Layout and routes

`app.html` is a horizontal top bar (`.top-bar`, hidden in print by `styles.css`) above the page. The bar holds two components from `src/app/layout/`: `app-taskbar` (brand, Jobs, Generate CV) and `app-top-actions` (theme button, seasonal snow button, About link). The only pages are `/jobs` and `/generate-cv`; `/` and unknown URLs redirect to `/jobs`. A new page needs a route in `app.routes.ts` and a link in `taskbar.component.ts`.

### Jobs page

`GET /api/jobs` returns a JSON array of `JobDescription` objects, newest first (then higher id first), read from the PostgreSQL table `job_descriptions` (resource `jobsdb`). At startup the module applies EF Core migrations (`EnsureCreated` in `Memory` mode) and, if the table is empty, seeds 12 fictional jobs (ids 1 to 12; new rows start at id 101). An optional `search` query filters by title. `pages/jobs/` shows them in a read-only bento grid. `IJobDescriptionStore.AddAsync` saves a new job, but nothing calls it yet and there is no endpoint. Tile size comes from position and repeats every 12 (`jobs.component.css`, container queries), so any multiple of 12 leaves no gaps.

The module is `Services/Jobs/`, with all EF Core code in `Data/`. Rules (`specs/job-storage/`):

- Code outside the module uses only `IJobDescriptionService`, `IJobDescriptionStore`, their records and `JobsModule`. Never `JobsDbContext` or `JobEntity`; only the test project may.
- `Program.cs` has two job lines: `builder.AddJobs()` and `await app.InitializeJobsAsync()` (after `Build()`, so `dotnet ef` does not run it).
- `JobEntity` is the table shape, `JobDescription` the API shape; only `JobEntity` maps between them.
- The services are scoped. Do not inject them into a singleton.
- Seed data lives in `JobSeedData`, not in a migration.
- If the database is unreachable, `GET /api/jobs` returns 500 after the retries, which can take a few minutes. The Jobs page then shows "Unable to load jobs."

### Generate CV page

`pages/generate-cv/` takes a PDF (5 MB at most) and a job, posts them as `multipart/form-data` to `POST /api/cv/generate`, and shows the result in `app-cv-preview`, which prints through the `@media print` rules in `styles.css`. The specification is in `specs/generate-cv/`.

`Endpoints/CvEndpoints.cs` validates the upload (400), looks up the job (404) and calls the registered `ICvGenerator` from `Services/Cv/`; a rejected document returns 422 and a failed generation 502. Errors are JSON strings. `specs/generate-cv/contract.md` has the exact shapes and messages.

`Cv:Generator` is `Mock` (default, offline, does not read the PDF) or `Claude`, ignoring case. Claude mode sends the CV to Anthropic and needs `ANTHROPIC_API_KEY`, e.g. `Cv__Generator=Claude`. It has not yet been run against the real API.

### Theme

`ThemeService` sets `data-bs-theme` on `<html>` and saves the choice in `localStorage`; light is the default. `index.html` applies a saved dark theme before first paint. Colors are the `--app-*` variables in `styles.css`; use them instead of fixed colors.

### Christmas background

`app-christmas-background` (`src/app/layout/`) draws a decorative snowy scene behind every page with CSS and inline SVG only. `ChristmasService` holds the on/off choice, saved in `localStorage` as `christmas`; it is on by default. It shows only from December 1 to January 6 (local time, checked at app start); outside those dates the "Hide snow" button in `app-top-actions` is gone too. It is hidden in print and still under `prefers-reduced-motion`. While it is on, `<main>` has the class `festive` and the scene shows between the page content. Text that is not on a card needs the class `scene-panel` (`styles.css`), which gives it a solid background only while the scene is on. Do not put a background behind the whole page: it hides the scene.

### Animations

Animations are plain CSS, with no animation library. Shared keyframes (`app-enter`, `app-pulse`) are in `styles.css`. Put every animation or transition inside `@media screen and (prefers-reduced-motion: no-preference)`, so printing and reduced motion stay still.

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

- `NotificationFactory` matches only the exact string `SMS`, so `/patterns/factory?type=Sms` gets Email.
- `DecoratorNotificationService` blocks on `.Result` and does not pass on the `CancellationToken`.

Other gaps:

- `MyApp.ApiService.http` calls `GET /weatherforecast`, but the API does not map it.
- `Frontend.Dockerfile` runs `ng serve` without `--proxy-config`, so API calls do not work in that container.
- `artifacts/backend-publish/` is committed build output. Do not edit it.

## Copilot instructions

`.github/copilot-instructions.md` was written for a Blazor-to-Angular migration and is partly out of date: it refers to `src/MyApp.Web` (which does not exist), and its Redis note is out of date because the AppHost now registers `redis`. Check claims there against the code. Its rules that still apply:

- Keep the API resource named `apiservice`, and keep `MapDefaultEndpoints()`, health checks, service discovery and telemetry.
- Keep endpoint contracts unchanged unless the task requires a change.
- Keep the Angular app independent of the ASP.NET projects, using standalone components.
