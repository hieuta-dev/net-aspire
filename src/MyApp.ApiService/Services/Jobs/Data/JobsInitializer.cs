using Microsoft.EntityFrameworkCore;

namespace MyApp.ApiService.Services.Jobs.Data;

internal class JobsInitializer(JobsDbContext db)
{
    public async Task InitializeAsync(CancellationToken cancellationToken)
    {
        // The in-memory provider (Jobs:Storage=Memory) has no migrations.
        if (db.Database.IsRelational())
        {
            await db.Database.MigrateAsync(cancellationToken);
        }
        else
        {
            await db.Database.EnsureCreatedAsync(cancellationToken);
        }

        if (!await db.Jobs.AnyAsync(cancellationToken))
        {
            db.Jobs.AddRange(JobSeedData.Create());
            await db.SaveChangesAsync(cancellationToken);
        }
    }
}
