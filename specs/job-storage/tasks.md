# Tasks

Do these in order, after the prerequisite in `overview.md`. Types, table and startup rules are in `contract.md`. Unless a path says otherwise, files are under `src/MyApp.ApiService/Services/Jobs/`.

```
model -> services -> seed -> wiring -> AppHost -> tests -> final check -> memory mode -> docker or existing
```

## 1. Model

- Save the current response of `GET /api/jobs` outside the repository, to compare in step 7.
- Add to `MyApp.ApiService.csproj`: `Aspire.Npgsql.EntityFrameworkCore.PostgreSQL` 17.0.2 and `Microsoft.EntityFrameworkCore.Design` 10.0.15 (`PrivateAssets="all"`). Stay on EF Core 10, which this Aspire package uses on .NET 10.
- Create `NewJobDescription.cs` and `IJobDescriptionStore.cs`.
- Create `Data/JobEntity.cs`: one property per column, plus `ToJobDescription()` and `FromNew(NewJobDescription)`. Only this file maps between the shapes.
- Create `Data/JobsDbContext.cs`: table name, column names, identity start and index go in `OnModelCreating`.

## 2. Services

- `Data/DbJobDescriptionService.cs`: `GetAllAsync` reads without tracking, and the database does the sorting.
- `Data/DbJobDescriptionStore.cs`: `AddAsync` checks `Title` and `Company` with `ArgumentException.ThrowIfNullOrWhiteSpace`, inserts, saves, and returns the job with its new id.
- Pass the `CancellationToken` to every EF Core call. Never use `.Result` or `.Wait()`.
- Do not add an endpoint for the store.

## 3. Seed

- `Data/JobSeedData.cs`: copy the 12 jobs from `InMemoryJobDescriptionService` exactly, with ids 1 to 12. Keep the comment about tile sizes. Build new objects on each call, because EF Core tracks them.
- `Data/JobsInitializer.cs`: `InitializeAsync(CancellationToken)` migrates, then seeds if the table is empty, with one `SaveChangesAsync`.
- Keep the seed data out of the migration, so changing it needs no schema change.

## 4. Wiring

- `JobsModule.cs`:
  - `AddJobs` calls `builder.AddNpgsqlDbContext<JobsDbContext>("jobsdb")`, which also adds a health check, tracing and retries. It registers the two services and `JobsInitializer` as scoped.
  - `InitializeJobsAsync` creates a scope and runs `JobsInitializer` with `app.Lifetime.ApplicationStopping`.
- `Program.cs`: replace the in-memory registration with `builder.AddJobs()`, and put `await app.InitializeJobsAsync()` just before `app.Run()`. It must come after `builder.Build()`, so `dotnet ef` does not run it.
- Create the migration from `src/MyApp.ApiService`, then compare it with the table in `contract.md`. The command needs a connection string but does not connect:

  ```bash
  ConnectionStrings__jobsdb="Host=localhost;Database=jobsdb" \
    dotnet ef migrations add CreateJobDescriptions --output-dir Services/Jobs/Data/Migrations
  ```

- Delete `InMemoryJobDescriptionService.cs`.

## 5. AppHost

In `src/MyApp.AppHost`:

- Add `Aspire.Hosting.PostgreSQL` 17.0.2.
- In `AppHost.cs`, add `AddPostgres("postgres").WithDataVolume()`, then `.AddDatabase("jobsdb")`.
- On `apiservice`, add `.WithReference(jobsDb)` and `.WaitFor(jobsDb)`. Keep its name and health check.
- Do not set a password. Aspire generates one and keeps it in the AppHost user secrets. If those are lost, the old volume rejects the new password and must be deleted.

## 6. Tests

Create the xUnit project `src/MyApp.ApiService.Tests` (`net10.0`), add it to `MyApp.sln`, and use `Testcontainers.PostgreSql` (latest stable). Do not use the EF Core in-memory provider: it cannot check migrations, `text[]` or identity values. Each test starts with an empty database.

- Initializing an empty database gives 12 jobs with ids 1 to 12; doing it twice still gives 12.
- Initializing a table that already has a job adds nothing.
- `GetAllAsync` returns newest first, and the higher id first when dates are equal.
- `AddAsync` returns an id of 101 or more, and `GetAllAsync` then returns the same job with its tags in order.
- `AddAsync` with a blank title or company throws `ArgumentException` and saves nothing.

## 7. Final check

Docker must be running.

1. `dotnet build src/MyApp.sln`, `dotnet test src/MyApp.ApiService.Tests`, `npm run build` and `npm test -- --watch=false` pass.
2. Nothing outside the module, except the tests, refers to `JobsDbContext` or `JobEntity`.
3. Start the AppHost: `postgres`, `jobsdb` and `apiservice` are healthy.
4. `GET /api/jobs` is identical to the response saved in step 1.
5. `/jobs` shows 12 tiles without gaps, and Generate CV works for a seeded job in mock mode.
6. Insert a job with SQL and reload `/jobs`: it appears. Restart the AppHost: 13 jobs, no duplicates. Delete the test row.
7. Stop only PostgreSQL and reload `/jobs`: "Unable to load jobs." appears, possibly after a delay while the client retries.
8. The API runs alone with `ConnectionStrings__jobsdb` set.
9. Update `CLAUDE.md`:
   - the Jobs section, the `jobsdb` resource and the module rules
   - Docker is needed for the AppHost and the .NET tests
   - the API alone, and the backend container, need `ConnectionStrings__jobsdb`
   - the `dotnet test` and `dotnet ef migrations add` commands; remove "There are no .NET test projects"
   - the path `spec/generate-cv/`, which is now `specs/generate-cv/`

## 8. Memory mode

Do this after step 7. The rules are in `contract.md`, section "Storage mode".

- Add `Microsoft.EntityFrameworkCore.InMemory` 10.0.15 to `MyApp.ApiService.csproj`.
- `JobsModule.AddJobs`: read `Jobs:Storage`. `Postgres` keeps the current code. `Memory` calls `AddDbContext<JobsDbContext>` with `UseInMemoryDatabase("jobsdb")` and logs a warning at startup. Any other value throws. Register the same three scoped services in both modes.
- `Data/JobsInitializer.cs`: if the provider is relational, migrate; otherwise `EnsureCreated`. Seeding does not change.
- `AppHost.cs`: if `Jobs:Storage` is `Memory`, skip `postgres` and `jobsdb`, drop `WithReference` and `WaitFor` for the database, and add `.WithEnvironment("Jobs__Storage", "Memory")`.
- Tests in the test project that need no Docker:
  - Memory mode: initializing gives 12 jobs with ids 1 to 12, and twice still gives 12.
  - Memory mode: `AddAsync` returns an id above 12, `GetAllAsync` orders newest first then higher id, and a blank title or company throws and saves nothing.
  - `AddJobs` with `Jobs:Storage=Bogus` throws `InvalidOperationException`; with `Memory` it needs no connection string.
- Check:
  1. `dotnet test src/MyApp.ApiService.Tests` passes, and the memory tests also pass with Docker stopped.
  2. API alone with `Jobs__Storage=Memory` and no `ConnectionStrings__jobsdb`: `GET /api/jobs` equals the response saved in step 1.
  3. `dotnet run --project src/MyApp.AppHost -- --Jobs:Storage=Memory` starts `apiservice` with no container.
  4. Without the setting, the PostgreSQL path is unchanged (step 7 still passes).
- `CLAUDE.md`: add the setting, the no-Docker commands and the id difference.

## 9. Docker or an existing instance

Do this after step 8. The rules are in `contract.md`, section "Docker or an existing instance (AppHost)".

- `src/MyApp.AppHost/AppHost.cs` only; `Aspire.Hosting.Redis` is already referenced.
- Read `ConnectionStrings:jobsdb` and `ConnectionStrings:redis` from the AppHost configuration.
  - PostgreSQL: memory mode wins; else a connection string gives `AddConnectionString("jobsdb")`; else `AddPostgres("postgres").WithDataVolume().AddDatabase("jobsdb")` as now.
  - Redis: a connection string gives `AddConnectionString("redis")`; else, unless memory mode, `AddRedis("redis")`.
  - On `apiservice`, call `WithReference` for each resource that exists, and `WaitFor` only for containers.
- Check:
  1. Default: `postgres` and `redis` containers start and are healthy, and `GET /api/jobs` equals the response saved in step 1.
  2. `ConnectionStrings__jobsdb` set to a separate PostgreSQL container: no `postgres` container from the AppHost, `GET /api/jobs` still returns the 12 jobs.
  3. `ConnectionStrings__redis` set: no `redis` container from the AppHost, and `apiservice` has `ConnectionStrings__redis`.
  4. `-- --Jobs:Storage=Memory`: no containers.
- `CLAUDE.md`: describe the two services, the precedence and how to pass a connection string.
