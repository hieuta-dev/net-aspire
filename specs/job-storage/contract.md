# Contract

All tasks code against this file. Change it here first.

## Endpoint

`GET /api/jobs` keeps its JSON shape, its order and the ids of the 12 current jobs. The Angular app does not change.

If the database cannot be reached, the endpoint returns 500. The Jobs page already shows this as "Unable to load jobs."

## C# types

In `Services/Jobs/`. `JobDescription` and `IJobDescriptionService` do not change:

```csharp
public interface IJobDescriptionService
{
    Task<IReadOnlyList<JobDescription>> GetAllAsync(CancellationToken cancellationToken);
}
```

`GetAllAsync` orders by `PostedOn` descending, then `Id` descending.

New:

```csharp
public record NewJobDescription(
    string Title, string Company, string Location, string EmploymentType,
    string SalaryRange, string Summary, IReadOnlyList<string> Tags, DateOnly PostedOn);

public interface IJobDescriptionStore
{
    // Returns the saved job with its database id.
    // A null or blank Title or Company throws ArgumentException (or a subclass) and saves nothing.
    Task<JobDescription> AddAsync(NewJobDescription job, CancellationToken cancellationToken);
}

public static class JobsModule
{
    public static IHostApplicationBuilder AddJobs(this IHostApplicationBuilder builder);
    public static Task InitializeJobsAsync(this WebApplication app);
}
```

In `Services/Jobs/Data/`, private to the module: `JobEntity`, `JobsDbContext`, `DbJobDescriptionService`, `DbJobDescriptionStore`, `JobSeedData`, `JobsInitializer`.

All services are scoped, because `JobsDbContext` is scoped. Do not inject them into a singleton.

## Table `job_descriptions`

| Column | Type | Note |
| --- | --- | --- |
| `id` | `integer` | primary key, identity by default, starts at 101 |
| `title` | `text` | |
| `company` | `text` | |
| `location` | `text` | |
| `employment_type` | `text` | |
| `salary_range` | `text` | |
| `summary` | `text` | |
| `tags` | `text[]` | keeps its order |
| `posted_on` | `date` | indexed |

Every column is `NOT NULL`. Ids 1 to 12 belong to the seeded jobs; starting the identity at 101 keeps new ids clear of them.

## Configuration

The connection string is `ConnectionStrings:jobsdb`.

- With the AppHost, Aspire supplies it. The database resource must be named `jobsdb`.
- With the API alone, set the environment variable `ConnectionStrings__jobsdb`.

### Docker or an existing instance (AppHost)

The AppHost has two backing services. For each one, it picks the first row that applies:

| Service (resource) | Existing instance | Container |
| --- | --- | --- |
| PostgreSQL (`jobsdb`) | `ConnectionStrings:jobsdb` is set | `postgres` container with a data volume, database `jobsdb` |
| Redis (`redis`) | `ConnectionStrings:redis` is set | `redis` container |

- Set a connection string in the AppHost configuration: the environment variable `ConnectionStrings__jobsdb` or `ConnectionStrings__redis`, or the AppHost user secrets (`dotnet user-secrets set ConnectionStrings:jobsdb "<value>" --project src/MyApp.AppHost`). Use the secrets for any string with a password. Never commit one.
- With a connection string, the AppHost registers the resource with `AddConnectionString`, starts no container for that service, and still passes `ConnectionStrings__<name>` to `apiservice`. The two services are independent: one can use an existing instance while the other runs in Docker.
- `apiservice` waits for the resource it references (`WaitFor`) only when it is a container. An existing instance is not health-checked by the AppHost; the API's own health check covers PostgreSQL.
- An existing PostgreSQL instance must accept the connection string's user to create and alter tables in that database, because the API applies migrations at startup.
- `Jobs:Storage=Memory` is the no-Docker mode and wins over everything for PostgreSQL. In that mode the Redis container is not started either, unless `ConnectionStrings:redis` is set.
- The API alone is not affected: it reads `ConnectionStrings__jobsdb` as before and has no Redis setting.
- Redis has no consumer yet, so no Redis client package, health check or code is added to the API.

### Storage mode

`Jobs:Storage` (environment variable `Jobs__Storage`), ignoring case:

| Value | Behaviour |
| --- | --- |
| `Postgres` (default, also when missing or blank) | Everything above. `ConnectionStrings:jobsdb` is required. |
| `Memory` | `JobsDbContext` uses the EF Core in-memory provider. No Docker, no connection string, no health check for the database. |
| anything else | `AddJobs` throws `InvalidOperationException` naming the value and the two allowed ones. |

In `Memory` mode:

- Startup creates the schema with `EnsureCreated` instead of migrations, then seeds the same 12 jobs when empty.
- Data lives in the API process and is lost on exit. Restarting seeds again.
- Ids: the seed keeps 1 to 12; new jobs get the next free id (13 or more), not 101 or more. `GetAllAsync` order, `AddAsync` validation and the `GET /api/jobs` shape and order are the same.
- It is for local development only. The API logs a warning at startup.
- The in-memory provider does not enforce `NOT NULL` or column types, so it cannot replace the PostgreSQL tests.

The AppHost: with `Jobs:Storage=Memory` (e.g. `dotnet run --project src/MyApp.AppHost -- --Jobs:Storage=Memory`) it registers no `postgres` or `jobsdb`, does not wait for a database, and passes `Jobs__Storage=Memory` to `apiservice`. Docker is then not needed.

The repository is public: never commit a connection string that contains a password.

## Startup

`InitializeJobsAsync` runs before `app.Run()`:

1. Apply pending migrations (`Memory` mode: create the schema).
2. If `job_descriptions` is empty, insert the 12 seed jobs in one save.

A restart never duplicates or overwrites rows. If all rows are deleted, the next start seeds again. A failure here stops the API instead of serving a broken one. This assumes one API instance.
