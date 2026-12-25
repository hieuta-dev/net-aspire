using Microsoft.EntityFrameworkCore;
using MyApp.ApiService.Services.Jobs.Data;

namespace MyApp.ApiService.Services.Jobs;

public static class JobsModule
{
    public static IHostApplicationBuilder AddJobs(this IHostApplicationBuilder builder)
    {
        var storage = builder.Configuration["Jobs:Storage"];
        if (string.IsNullOrWhiteSpace(storage) || string.Equals(storage, "Postgres", StringComparison.OrdinalIgnoreCase))
        {
            // Also adds a health check, tracing and retries.
            builder.AddNpgsqlDbContext<JobsDbContext>("jobsdb");
        }
        else if (string.Equals(storage, "Memory", StringComparison.OrdinalIgnoreCase))
        {
            // For developers without Docker. Data lives in this process and is lost on exit.
            builder.Services.AddDbContext<JobsDbContext>(options => options.UseInMemoryDatabase("jobsdb"));
            builder.Services.AddHostedService<MemoryStorageWarning>();
        }
        else
        {
            throw new InvalidOperationException(
                $"Jobs:Storage '{storage}' is not supported. Use 'Postgres' (default) or 'Memory'.");
        }

        builder.Services.AddScoped<IJobDescriptionService, DbJobDescriptionService>();
        builder.Services.AddScoped<IJobDescriptionStore, DbJobDescriptionStore>();
        builder.Services.AddScoped<JobsInitializer>();
        return builder;
    }

    public static async Task InitializeJobsAsync(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var initializer = scope.ServiceProvider.GetRequiredService<JobsInitializer>();
        await initializer.InitializeAsync(app.Lifetime.ApplicationStopping);
    }
}

internal sealed class MemoryStorageWarning(ILogger<MemoryStorageWarning> logger) : IHostedService
{
    public Task StartAsync(CancellationToken cancellationToken)
    {
        logger.LogWarning("Jobs:Storage=Memory: jobs are kept in memory and lost on exit. For local development only.");
        return Task.CompletedTask;
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
