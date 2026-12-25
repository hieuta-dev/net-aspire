using Microsoft.EntityFrameworkCore;

namespace MyApp.ApiService.Services.Jobs.Data;

internal class JobsDbContext(DbContextOptions<JobsDbContext> options) : DbContext(options)
{
    public DbSet<JobEntity> Jobs => Set<JobEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<JobEntity>(job =>
        {
            job.ToTable("job_descriptions");
            job.HasKey(j => j.Id);
            job.Property(j => j.Id).HasColumnName("id").UseIdentityByDefaultColumn().HasIdentityOptions(startValue: 101);
            job.Property(j => j.Title).HasColumnName("title").HasColumnType("text").IsRequired();
            job.Property(j => j.Company).HasColumnName("company").HasColumnType("text").IsRequired();
            job.Property(j => j.Location).HasColumnName("location").HasColumnType("text").IsRequired();
            job.Property(j => j.EmploymentType).HasColumnName("employment_type").HasColumnType("text").IsRequired();
            job.Property(j => j.SalaryRange).HasColumnName("salary_range").HasColumnType("text").IsRequired();
            job.Property(j => j.Summary).HasColumnName("summary").HasColumnType("text").IsRequired();
            job.Property(j => j.Tags).HasColumnName("tags").HasColumnType("text[]").IsRequired();
            job.Property(j => j.PostedOn).HasColumnName("posted_on").HasColumnType("date").IsRequired();
            job.HasIndex(j => j.PostedOn);
        });
    }
}
