namespace MyApp.ApiService.Services.Jobs.Data;

internal class DbJobDescriptionStore(JobsDbContext db) : IJobDescriptionStore
{
    public async Task<JobDescription> AddAsync(NewJobDescription job, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(job);
        ArgumentException.ThrowIfNullOrWhiteSpace(job.Title);
        ArgumentException.ThrowIfNullOrWhiteSpace(job.Company);

        var entity = JobEntity.FromNew(job);
        db.Jobs.Add(entity);
        await db.SaveChangesAsync(cancellationToken);
        return entity.ToJobDescription();
    }
}
