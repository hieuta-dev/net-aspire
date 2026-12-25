using System.Globalization;
using Microsoft.AspNetCore.Mvc;
using MyApp.ApiService.Services.Cv;
using MyApp.ApiService.Services.Jobs;

namespace MyApp.ApiService.Endpoints;

public static class CvEndpoints
{
    private const int MaxFileBytes = 5 * 1024 * 1024;

    public static IEndpointRouteBuilder MapCvEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapPost("/api/cv/generate", async (
            IFormFile? file,
            [FromForm] string? jobId,
            IJobDescriptionService jobDescriptionService,
            ICvGenerator cvGenerator,
            ILoggerFactory loggerFactory,
            CancellationToken cancellationToken) =>
        {
            if (file is null || file.Length == 0)
            {
                return Results.BadRequest("A PDF file is required.");
            }

            if (file.Length > MaxFileBytes)
            {
                return Results.BadRequest("The file must be 5 MB or smaller.");
            }

            var pdf = new byte[file.Length];
            await using (var stream = file.OpenReadStream())
            {
                await stream.ReadExactlyAsync(pdf, cancellationToken);
            }

            if (!pdf.AsSpan().StartsWith("%PDF-"u8))
            {
                return Results.BadRequest("The file must be a PDF.");
            }

            if (!int.TryParse(jobId, NumberStyles.Integer, CultureInfo.InvariantCulture, out var id))
            {
                return Results.BadRequest("A valid jobId is required.");
            }

            var jobs = await jobDescriptionService.GetAllAsync(cancellationToken);
            var job = jobs.FirstOrDefault(candidate => candidate.Id == id);
            if (job is null)
            {
                return Results.NotFound("Job not found.");
            }

            var logger = loggerFactory.CreateLogger(typeof(CvEndpoints));

            try
            {
                var cv = await cvGenerator.GenerateAsync(pdf, job, cancellationToken);
                return Results.Ok(new GeneratedCv(job.Id, job.Title, job.Company, cvGenerator.Name, cv));
            }
            catch (CvRejectedException ex)
            {
                return Results.UnprocessableEntity(ex.Message);
            }
            catch (CvGenerationException ex)
            {
                logger.LogError(ex, "CV generation failed for job {JobId}.", job.Id);
                return Results.Json("Unable to generate the CV right now.", statusCode: StatusCodes.Status502BadGateway);
            }
        })
        .DisableAntiforgery()
        .WithName("GenerateCv");

        return endpoints;
    }
}
