var builder = DistributedApplication.CreateBuilder(args);

// Each backing service runs in Docker by default. Setting ConnectionStrings:<name> (environment
// variable ConnectionStrings__<name>, or AppHost user secrets) uses an existing instance instead.
// Jobs:Storage=Memory runs without Docker: no PostgreSQL, and jobs live in the API process.
var useMemory = string.Equals(builder.Configuration["Jobs:Storage"], "Memory", StringComparison.OrdinalIgnoreCase);
var existingJobsDb = !string.IsNullOrWhiteSpace(builder.Configuration["ConnectionStrings:jobsdb"]);
var existingRedis = !string.IsNullOrWhiteSpace(builder.Configuration["ConnectionStrings:redis"]);

var apiService = builder.AddDotnetProject("apiservice", "../MyApp.ApiService/MyApp.ApiService.csproj")
    .WithHttpHealthCheck("/health");

if (useMemory)
{
    apiService.WithEnvironment("Jobs__Storage", "Memory");
}
else if (existingJobsDb)
{
    apiService.WithReference(builder.AddConnectionString("jobsdb"));
}
else
{
    // No password is set: Aspire generates one and keeps it in the AppHost user secrets.
    // If those secrets are lost, the old data volume rejects the new password and must be deleted.
    var jobsDb = builder.AddPostgres("postgres")
        .WithDataVolume()
        .AddDatabase("jobsdb");

    apiService.WithReference(jobsDb).WaitFor(jobsDb);
}

// Nothing in the API uses Redis yet; it only receives the connection string.
if (existingRedis)
{
    apiService.WithReference(builder.AddConnectionString("redis"));
}
else if (!useMemory)
{
    var redis = builder.AddRedis("redis");
    apiService.WithReference(redis).WaitFor(redis);
}

builder.AddNpmApp("angularfrontend", "../MyApp.Angular", "start")
    .WithHttpEndpoint(port: 4200, env: "PORT")
    .WithExternalHttpEndpoints()
    .WithReference(apiService)
    .WithEnvironment("API_SERVICE_URL", apiService.GetEndpoint("http"))
    .WaitFor(apiService);

builder.Build().Run();
