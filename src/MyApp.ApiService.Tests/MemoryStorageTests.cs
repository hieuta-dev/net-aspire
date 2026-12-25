using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using MyApp.ApiService.Services.Jobs;
using MyApp.ApiService.Services.Jobs.Data;

namespace MyApp.ApiService.Tests;

// Jobs:Storage=Memory needs no Docker, so these run anywhere.
public class MemoryStorageTests : IDisposable
{
    private readonly ServiceProvider _provider;

    public MemoryStorageTests()
    {
        var name = $"jobs_{Guid.NewGuid():N}";
        _provider = new ServiceCollection()
            .AddDbContext<JobsDbContext>(o => o.UseInMemoryDatabase(name))
            .BuildServiceProvider();
    }

    public void Dispose() => _provider.Dispose();

    private JobsDbContext NewDb() => _provider.CreateScope().ServiceProvider.GetRequiredService<JobsDbContext>();

    private static NewJobDescription NewJob(string title = "Engineer", string company = "Acme", DateOnly? postedOn = null) =>
        new(title, company, "Remote", "Full-time", "$1", "Summary.", ["b", "a"], postedOn ?? new DateOnly(2027, 1, 1));

    [Fact]
    public async Task Initialize_seeds_twelve_jobs_with_ids_1_to_12_and_is_repeatable()
    {
        await new JobsInitializer(NewDb()).InitializeAsync(CancellationToken.None);
        await new JobsInitializer(NewDb()).InitializeAsync(CancellationToken.None);

        var all = await new DbJobDescriptionService(NewDb()).GetAllAsync(CancellationToken.None);

        Assert.Equal(12, all.Count);
        Assert.Equal(Enumerable.Range(1, 12), all.Select(j => j.Id).Order());
    }

    [Fact]
    public async Task Add_gives_an_id_above_12_and_GetAll_orders_newest_first_then_higher_id()
    {
        await new JobsInitializer(NewDb()).InitializeAsync(CancellationToken.None);
        var store = new DbJobDescriptionStore(NewDb());
        var low = await store.AddAsync(NewJob("Low", postedOn: new DateOnly(2030, 1, 1)), CancellationToken.None);
        var high = await new DbJobDescriptionStore(NewDb()).AddAsync(NewJob("High", postedOn: new DateOnly(2030, 1, 1)), CancellationToken.None);

        var all = await new DbJobDescriptionService(NewDb()).GetAllAsync(CancellationToken.None);

        Assert.True(low.Id > 12 && high.Id > low.Id);
        Assert.Equal([high.Id, low.Id], all.Take(2).Select(j => j.Id));
        Assert.Equal(["b", "a"], all[0].Tags);
        Assert.Equal(14, all.Count);
    }

    [Theory]
    [InlineData("", "Acme")]
    [InlineData("Engineer", " ")]
    [InlineData(null, "Acme")]
    public async Task Add_with_a_blank_title_or_company_throws_and_saves_nothing(string? title, string? company)
    {
        await Assert.ThrowsAnyAsync<ArgumentException>(() =>
            new DbJobDescriptionStore(NewDb()).AddAsync(NewJob(title!, company!), CancellationToken.None));

        Assert.Empty(await new DbJobDescriptionService(NewDb()).GetAllAsync(CancellationToken.None));
    }

    [Theory]
    [InlineData("Memory")]
    [InlineData("memory")]
    public void AddJobs_in_memory_mode_needs_no_connection_string(string value)
    {
        var builder = Host.CreateApplicationBuilder();
        builder.Configuration["Jobs:Storage"] = value;

        builder.AddJobs();

        using var host = builder.Build();
        using var scope = host.Services.CreateScope();
        Assert.NotNull(scope.ServiceProvider.GetRequiredService<IJobDescriptionService>());
        Assert.NotNull(scope.ServiceProvider.GetRequiredService<IJobDescriptionStore>());
    }

    [Fact]
    public void AddJobs_with_an_unknown_storage_value_throws()
    {
        var builder = Host.CreateApplicationBuilder();
        builder.Configuration["Jobs:Storage"] = "Bogus";

        var ex = Assert.Throws<InvalidOperationException>(() => builder.AddJobs());

        Assert.Contains("Bogus", ex.Message);
    }
}
