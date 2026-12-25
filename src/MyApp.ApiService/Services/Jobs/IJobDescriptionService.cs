namespace MyApp.ApiService.Services.Jobs;

public interface IJobDescriptionService
{
    Task<IReadOnlyList<JobDescription>> GetAllAsync(CancellationToken cancellationToken);
}
