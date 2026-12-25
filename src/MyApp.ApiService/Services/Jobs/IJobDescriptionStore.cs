namespace MyApp.ApiService.Services.Jobs;

public interface IJobDescriptionStore
{
    /// <summary>
    /// Returns the saved job with its database id.
    /// A null or blank Title or Company throws ArgumentException (or a subclass) and saves nothing.
    /// </summary>
    Task<JobDescription> AddAsync(NewJobDescription job, CancellationToken cancellationToken);
}
