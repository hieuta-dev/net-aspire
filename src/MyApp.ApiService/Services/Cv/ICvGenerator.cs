using MyApp.ApiService.Services.Jobs;

namespace MyApp.ApiService.Services.Cv;

public interface ICvGenerator
{
    string Name { get; } // "mock" or "claude"
    Task<CvContent> GenerateAsync(byte[] pdf, JobDescription job, CancellationToken cancellationToken);
}
