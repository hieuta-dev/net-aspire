# Copilot instructions

## Repository purpose

This is a .NET Aspire solution that currently contains an API service and a Blazor server frontend. The frontend migration goal is to replace Blazor with Angular while preserving the existing Aspire application topology and backend interactions.

## Solution layout

- `src/MyApp.sln` - solution file.
- `src/MyApp.AppHost/AppHost.cs` - Aspire composition root. It currently registers Redis, `apiservice`, and `webfrontend`.
- `src/MyApp.ApiService/` - ASP.NET Core minimal API. It exposes `/`, `/weatherforecast`, `/health`, `/alive`, and OpenAPI in development.
- `src/MyApp.Angular/` - independent Angular frontend. It must not reference or depend on ASP.NET projects.
- `src/MyApp.ServiceDefaults/` - shared Aspire health, service discovery, resilience, telemetry, and OTLP configuration.
- `src/aspire.config.json` - configuration metadata; do not assume it is authoritative without checking `AppHost.cs`.

Generated `bin/`, `obj/`, and package output directories must not be edited or committed.

## Architectural rules

1. Keep the API, AppHost, ServiceDefaults, Redis interaction, health checks, service discovery, and telemetry behavior intact unless the migration explicitly requires a change.
2. Replace the Blazor frontend with Angular; do not add Angular inside the existing Razor project as a blended application.
3. Keep backend endpoint contracts unchanged unless the task explicitly requires a contract change.
4. Preserve service discovery and startup dependencies in Aspire:
   - the API resource must remain named `apiservice`;
   - the cache resource must remain in the composition and referenced by the frontend as needed;
   - the Angular resource must wait for the API and Redis resources it depends on.
5. The browser-facing Angular application needs a browser-compatible URL or proxy configuration. Do not expose an ASP.NET-only `HttpClient` base address or expect Angular to resolve Aspire service-discovery names directly.
6. Before changing HTTP behavior, inspect `src/MyApp.ApiService/Program.cs` and `src/MyApp.Web/WeatherApiClient.cs`. The existing frontend contract is `GET /weatherforecast`.
7. If CORS is required for direct browser calls, configure it narrowly in the API and document the allowed Angular origins. Prefer an Aspire-aware reverse proxy or Angular development proxy when it avoids an unnecessary CORS setup.
8. Do not remove the API project, Redis cache, health endpoints, OpenTelemetry configuration, or `MapDefaultEndpoints()` as part of the UI migration.

## Migration target

Use Angular standalone components and modern Angular patterns unless the repository already contains an Angular project with established conventions.

Implement these routes and behavior:

- `/` - Home page with the existing "Hello, world!" heading and welcome text.
- `/counter` - client-side counter. It must start at 0 and increment on button click.
- `/weather` - loads `GET /weatherforecast`, shows a loading state while pending, and renders the returned forecast table.
- preserve navigation and the existing top/sidebar layout:
  - MyApp brand
  - Home
  - Counter
  - Weather
  - About link to https://learn.microsoft.com/aspnet/core/

The weather data shape is:

```ts
interface WeatherForecast {
  date: string;
  temperatureC: number;
  temperatureF: number;
  summary: string | null;
}
```

Match the API values, including the existing `temperatureF` result and the five-date forecast behavior. Do not recompute or rename fields without evidence that the API contract changed.

## Angular project conventions

When creating or modifying the Angular project:

- keep source code in `src/MyApp.Web/ClientApp`, separate from `src/MyApp.ApiService/`;
- `src/MyApp.Web` remains the ASP.NET Core host for the built Angular static assets and API proxy;
- run Angular builds through `src/MyApp.Web/MyApp.Web.csproj` so Aspire builds and serves the frontend automatically;
- copy Angular build output to `src/MyApp.Web/wwwroot/browser` during the .NET build;
- use Angular Router for `/`, `/counter`, and `/weather`;
- use `HttpClient` and typed models for API calls;
- place environment-dependent API configuration in Angular environment or proxy configuration rather than hardcoding deployment URLs;
- keep data-access logic in a service, not directly in multiple components;
- handle loading and HTTP errors visibly;
- use concise component and service tests for route behavior and API mapping;
- use Bootstrap-compatible markup and reuse the visual structure/colors in the current Razor and CSS files, but do not copy Blazor runtime files or Razor syntax;
- do not preserve Blazor server render modes, Razor components, Razor CSS isolation, or `_framework/blazor.web.js` in the Angular implementation.

## AppHost integration conventions

- make the smallest AppHost change that registers the Angular resource and removes the Blazor resource;
- do not remove the API reference, cache reference, external endpoint, health check, or wait-for dependencies needed by the frontend;
- use the Aspire hosting integration already available to the solution or add the appropriate package manifest change through the package manager. Do not invent unsupported API names;
- add a proxy or endpoint configuration that makes `/weatherforecast` reachable by Angular in development and deployment;
- if the frontend resource replaces `MyApp.Web`, update the solution/project references and resource names consistently;
- never modify generated `.assets` or `.aspire` build files.

## Code change rules

- make surgical changes and preserve existing behavior;
- do not change unrelated API, Redis, telemetry, or service defaults behavior;
- prefer existing project patterns and package versions;
- inspect before editing; do not assume a page or endpoint is implemented elsewhere;
- add or update tests only for behavior introduced or changed by the migration;
- exclude `bin/` and `obj/` output from diffs and searches.

## Validation

Run the smallest relevant checks, then escalate:

1. `dotnet build src/MyApp.sln`
2. `dotnet run --project src/MyApp.AppHost/MyApp.AppHost.csproj`
3. In the Angular project, run `npm test -- --watch=false` and `npm run build`, or the equivalent scripts in `package.json`.
4. Verify:
   - Aspire starts the API and Angular resources;
   - `/` renders the Home page;
   - `/counter` increments the displayed count;
   - `/weather` loads `/weatherforecast` and shows date, Celsius, Fahrenheit, and summary;
   - API, cache, health, and service-discovery behavior still work.

Do not report the migration complete until the solution builds and the relevant Angular routes and API call have been verified.
