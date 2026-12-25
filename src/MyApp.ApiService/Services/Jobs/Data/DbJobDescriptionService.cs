using Microsoft.EntityFrameworkCore;

namespace MyApp.ApiService.Services.Jobs.Data;

internal class DbJobDescriptionService(JobsDbContext db) : IJobDescriptionService
{
    public async Task<IReadOnlyList<JobDescription>> GetAllAsync(CancellationToken cancellationToken)
    {
        var entities = await db.Jobs
            .AsNoTracking()
            .OrderByDescending(j => j.PostedOn)
            .ThenByDescending(j => j.Id)
            .ToListAsync(cancellationToken);

        return entities.Select(e => e.ToJobDescription()).ToList();
    }
}
