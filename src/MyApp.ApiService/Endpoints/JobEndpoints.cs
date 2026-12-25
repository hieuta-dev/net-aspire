using MyApp.ApiService.Services.Jobs;

namespace MyApp.ApiService.Endpoints;

public static class JobEndpoints
{
    public static IEndpointRouteBuilder MapJobEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGet("/api/jobs", async (
            string? search,
            IJobDescriptionService jobDescriptionService,
            CancellationToken cancellationToken) =>
        {
            var jobs = await jobDescriptionService.GetAllAsync(cancellationToken);
            if (string.IsNullOrWhiteSpace(search))
            {
                return Results.Ok(jobs);
            }

            var term = search.Trim();
            var matches = jobs.Where(job => job.Title.Contains(term, StringComparison.OrdinalIgnoreCase));
            return Results.Ok(matches);
        })
        .WithName("GetJobs");

        return endpoints;
    }
}
