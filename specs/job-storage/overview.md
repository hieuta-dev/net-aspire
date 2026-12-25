# Store JDs in a database: overview

## Context

`GET /api/jobs` serves 12 job descriptions (JDs) hard-coded in `InMemoryJobDescriptionService`. This feature moves them to PostgreSQL. The Jobs and Generate CV pages keep working unchanged, and a storage service is ready for later use.

## Decisions

| Topic | Decision | Status |
| --- | --- | --- |
| Database | PostgreSQL, run by Aspire as a container with a data volume | Confirmed |
| API | Read only: `GET /api/jobs`, no new endpoint | Confirmed |
| Storage | A service, `IJobDescriptionStore`, with no caller yet | Confirmed |
| Seed data | The 12 current jobs | Confirmed |
| In-memory list | Removed | Confirmed |
| Data access | EF Core with migrations, applied at startup | Assumed, change if wanted |
| Storage operations | `AddAsync` only; update and delete when something needs them | Assumed, change if wanted |
| No-Docker mode | `Jobs:Storage=Memory` swaps PostgreSQL for the EF Core in-memory provider, for developers without Docker. Data is lost on exit. Default stays PostgreSQL | Assumed, change if wanted |
| Docker or existing instance | In the AppHost, PostgreSQL (`jobsdb`) and Redis (`redis`) each run as a Docker container by default. A connection string for a service makes the AppHost use that existing instance and start no container for it | Assumed, change if wanted |
| Redis use | The AppHost registers Redis and gives `apiservice` its connection string. The API has no Redis client yet, because nothing uses it | Assumed, change if wanted |
| Tests | A first .NET test project, because no endpoint exercises `AddAsync` | Assumed, change if wanted |

## Flow

```
JobEndpoints, CvEndpoints          future "add job" caller
        |                                   |
        v                                   v
IJobDescriptionService (read)      IJobDescriptionStore (write)
        |                                   |
DbJobDescriptionService            DbJobDescriptionStore
        +----------------+------------------+
                         v
        JobsDbContext -> PostgreSQL "jobsdb"

Startup: migrate -> seed if empty -> accept requests

Jobs:Storage=Memory: same services, JobsDbContext on the EF Core
in-memory provider; create schema -> seed -> accept requests
```

## Module rules

The module is `src/MyApp.ApiService/Services/Jobs/`, with all EF Core code under `Data/`.

- Code outside the module uses only the two interfaces, their records and `JobsModule`. It never uses `JobsDbContext` or `JobEntity`. The test project is the one exception.
- `Program.cs` has two job lines: `builder.AddJobs()` and `await app.InitializeJobsAsync()`.
- `JobEntity` is the table shape and `JobDescription` is the API shape. Mapping between them is in `JobEntity` only.
- The storage mode is chosen only inside `JobsModule`. Services, endpoints and the seed do not know which mode runs.
- Changing the database later touches only `Data/`, `JobsModule`, the packages, the AppHost and the tests.

## Tasks

All steps are in `tasks.md`, to be done in order.

## Prerequisite

Uncommitted edits on `feature/agents` (seen 2026-12-25) break the baseline. Fix or revert them, then commit, before starting `tasks.md`:

- `Endpoints/JobEndpoints.cs`: `search.Trim()` fails when `search` is missing, so plain `GET /api/jobs` returns 500. The Jobs page and the job list on Generate CV depend on it. If the search stays, a missing or blank `search` must return all jobs.
- `Endpoints/CvEndpoints.cs`: reads the jobs with `.Result` and `CancellationToken.None`. With a database this blocks a thread on real I/O. It also logs CV content, returns exception details in the 502 and rejects a file of exactly 5 MB, all against `specs/generate-cv/`.
- `pages/generate-cv/generate-cv.component.ts`: `generating` is not reset after an error, so the button stays disabled.
