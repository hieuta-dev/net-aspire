# Jobs page: bento grid with light and dark themes

## Context

The app only has the Aspire starter pages and the pattern demos. We want a new page that lists job descriptions in a bento grid, in a simple light/dark palette. The landing page content stays as it is.

An uncommitted first version of this feature is in the working tree. Decisions made:

- **Start over**: set the old version aside and write the feature fresh from the committed code.
- **Read-only grid**: no detail page, search, filter or database.
- **Theme covers the whole app**: one toggle in the shared top bar, light by default. In light mode the landing page looks as it does today, apart from the toggle and the Jobs link.

## Step 0: Set the old version aside

Stash it rather than delete it, so it can be recovered:

```bash
git stash push -u -m "old jobs page attempt" -- . ':!src/MyApp.ApiService/Endpoints/NotificationEndpoints.cs'
```

`NotificationEndpoints.cs` is left out on purpose. Its uncommitted change fixes `endpoints. Map Get(` from the last commit; without it the API does not compile.

Then check that `git status` shows only that file. The new code is written from this plan, not restored from the stash.

## Step 1: API

New files in `src/MyApp.ApiService`:

- `Services/Jobs/JobDescription.cs`: record with `Id`, `Title`, `Company`, `Location`, `EmploymentType`, `SalaryRange`, `Summary`, `Tags`, `PostedOn` (`DateOnly`).
- `Services/Jobs/IJobDescriptionService.cs`: `Task<IReadOnlyList<JobDescription>> GetAllAsync(CancellationToken)`.
- `Services/Jobs/InMemoryJobDescriptionService.cs`: **12** fictional jobs, newest first. Twelve fills the grid exactly. Jobs 1 and 7 get longer summaries because they land on large tiles.
- `Endpoints/JobEndpoints.cs`: `MapJobEndpoints` with `GET /api/jobs`, in the style of `NotificationEndpoints.cs`. Pass the `CancellationToken` on.

Edit `Program.cs` (singleton registration, `app.MapJobEndpoints()`) and add the request to `MyApp.ApiService.http`.

The path is `/api/jobs`, not `/jobs`, so that refreshing the `/jobs` page does not hit the API. The pattern pages have that bug today.

## Step 2: Theme

- `src/styles.css`: `--app-*` color variables on `:root`, overridden under `[data-bs-theme='dark']`. Bootstrap 5.3 is already loaded and restyles its own parts from that attribute.
- `src/app/theme.service.ts`: a `theme` signal and `toggle()`, which sets the attribute on `<html>` and saves the choice in `localStorage`.
- `src/index.html`: small inline script that applies a saved dark theme before first paint, to avoid a white flash.
- `src/app/app.ts`, `app.html`, `app.css`: toggle button in the top bar; replace fixed colors with variables. Light values equal today's colors, including the blue-purple sidebar. In dark mode the sidebar is near-black.

| Role | Light | Dark |
| --- | --- | --- |
| Page | `#ffffff` | `#111111` |
| Tile | `#f4f4f4` | `#1d1d1d` |
| Text | `#212529` | `#ededed` |
| Muted text | `#595959` | `#a6a6a6` |
| Lead tile / its text | `#161616` / `#fafafa` | `#f2f2f2` / `#161616` |

## Step 3: Jobs page

New `src/app/pages/jobs/jobs.component.ts` and `jobs.component.css`, following the loading/error/signal structure of `pages/weather/weather.component.ts`.

**Layout at 4 columns** (L = large 2x2, W = wide 2x1, the rest 1x1):

```
+-----------+-----+-----+
|  1  L     |  2  |  3  |
|  (lead)   +-----+-----+
|           |  4  W     |
+-----+-----+-----------+
|  5  |  6  |  7  L     |
+-----+-----+           |
|  8  W     |           |
+-----+-----+-----+-----+
|  9  | 10  | 11  | 12  |
+-----+-----+-----+-----+
```

- Size comes from position, repeating every 12: `12n+1` and `12n+7` large, `12n+4` and `12n+8` wide. The order stays newest first, and any multiple of 12 has no gaps. Other counts may leave space in the last rows.
- 4 columns on wide screens, 2 on medium, 1 on small. The same pattern also fills 2 columns with no gaps. Use container queries, because the sidebar takes up 250px of the viewport.
- Flat neutral tiles: no borders, shadows, gradients or accent color; 20px corners, 1rem gap. Only tile 1 is inverted, as the single focal point.
- Header: "Jobs" with the number of open roles beside it.
- Large tiles show title, company and location, full summary, tags, type, date and salary. Wide tiles clamp the summary to 2 lines. Small tiles leave the summary out, so they stay easy to scan. In one column, every tile shows its summary clamped to 3 lines.
- Semantic `ul`/`li`/`article`, plus loading, empty and error states. Tiles are not clickable, so no hover effect.

Also add:

- the lazy `jobs` route in `app.routes.ts`, above the `**` route
- a Jobs link after Home in `app.html`
- `'/api'` in the `context` list of `proxy.conf.cjs`

`pages/home/home.component.ts` is not touched.

## Step 4: Tests and docs

- `jobs.component.spec.ts`: renders one tile per job, plus the empty and error states.
- `theme.service.spec.ts`: default, reading an existing attribute, toggling and saving.
- `app.spec.ts`: Jobs link present.
- `CLAUDE.md`: the endpoint, the jobs page, the theme and the `/api` proxy rule.

## Verification

The active Node is 24.8.0, but Angular 22 needs 24.15 or later. Node 24.24.0 is already installed, so run `nvm use 24.24.0` first.

1. `dotnet build src/MyApp.ApiService`
2. From `src/MyApp.Angular`: `npm run build` and `npm test -- --watch=false`. Component CSS must stay under the 4 kB budget warning.
3. Run the API (`--launch-profile http`) and `npm start`; `curl http://127.0.0.1:4200/api/jobs` returns 12 jobs through the proxy.
4. In the browser with Playwright:
   - `/jobs` in light and dark at about 1440, 900 and 390px wide: no gaps, overflow or cut-off text.
   - Theme survives a refresh, and refreshing `/jobs` keeps the page.
   - `/` in light mode matches the original apart from the toggle and Jobs link.
   - Stopping the API shows the error message.

Nothing is committed unless you ask. The stash stays until you drop it.
