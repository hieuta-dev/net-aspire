using MyApp.ApiService.Services.Jobs;

namespace MyApp.ApiService.Endpoints;

public static class JobEndpoints
{
    public static IEndpointRouteBuilder MapJobEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGet("/api/jobs", async (
            IJobDescriptionService jobDescriptionService,
            CancellationToken cancellationToken) =>
        {
            var jobs = await jobDescriptionService.GetAllAsync(cancellationToken);
            return Results.Ok(jobs);
        })
        .WithName("GetJobs");

        return endpoints;
    }
}
