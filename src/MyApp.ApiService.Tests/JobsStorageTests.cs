using Microsoft.EntityFrameworkCore;
using MyApp.ApiService.Services.Jobs;
using MyApp.ApiService.Services.Jobs.Data;

namespace MyApp.ApiService.Tests;

[Collection(PostgresCollection.Name)]
public class JobsStorageTests(PostgresFixture postgres) : IAsyncLifetime
{
    private JobsDbContext _db = null!;

    public async Task InitializeAsync() => _db = await postgres.CreateEmptyDatabaseAsync();

    public async Task DisposeAsync()
    {
        await _db.Database.EnsureDeletedAsync();
        await _db.DisposeAsync();
    }

    private static NewJobDescription NewJob(
        string title = "Platform Engineer", string company = "Acme", DateOnly? postedOn = null,
        params string[] tags) =>
        new(title, company, "Remote", "Full-time", "$100k", "Summary.",
            tags.Length > 0 ? tags : ["C#", "Aspire", "SQL"], postedOn ?? new DateOnly(2027, 1, 1));

    [Fact]
    public async Task Initialize_on_empty_database_seeds_twelve_jobs_and_is_repeatable()
    {
        var initializer = new JobsInitializer(_db);

        await initializer.InitializeAsync(CancellationToken.None);
        var first = await new DbJobDescriptionService(_db).GetAllAsync(CancellationToken.None);
        await initializer.InitializeAsync(CancellationToken.None);
        var second = await new DbJobDescriptionService(_db).GetAllAsync(CancellationToken.None);

        Assert.Equal(12, first.Count);
        Assert.Equal(Enumerable.Range(1, 12), first.Select(j => j.Id).Order());
        Assert.Equal(12, second.Count);
    }

    [Fact]
    public async Task Initialize_adds_nothing_when_the_table_already_has_a_job()
    {
        await _db.Database.MigrateAsync();
        var saved = await new DbJobDescriptionStore(_db).AddAsync(NewJob(), CancellationToken.None);

        await new JobsInitializer(_db).InitializeAsync(CancellationToken.None);

        var all = await new DbJobDescriptionService(_db).GetAllAsync(CancellationToken.None);
        var only = Assert.Single(all);
        Assert.Equal(saved.Id, only.Id);
    }

    [Fact]
    public async Task GetAll_returns_newest_first_and_higher_id_first_when_dates_are_equal()
    {
        await _db.Database.MigrateAsync();
        var store = new DbJobDescriptionStore(_db);
        var older = await store.AddAsync(NewJob("Older", postedOn: new DateOnly(2027, 1, 1)), CancellationToken.None);
        var tieLow = await store.AddAsync(NewJob("TieLow", postedOn: new DateOnly(2027, 1, 5)), CancellationToken.None);
        var tieHigh = await store.AddAsync(NewJob("TieHigh", postedOn: new DateOnly(2027, 1, 5)), CancellationToken.None);
        var newest = await store.AddAsync(NewJob("Newest", postedOn: new DateOnly(2027, 1, 9)), CancellationToken.None);

        var all = await new DbJobDescriptionService(_db).GetAllAsync(CancellationToken.None);

        Assert.Equal([newest.Id, tieHigh.Id, tieLow.Id, older.Id], all.Select(j => j.Id));
    }

    [Fact]
    public async Task Add_returns_an_id_of_101_or_more_and_GetAll_returns_the_same_job_with_ordered_tags()
    {
        await new JobsInitializer(_db).InitializeAsync(CancellationToken.None);

        var saved = await new DbJobDescriptionStore(_db).AddAsync(
            NewJob(postedOn: new DateOnly(2030, 1, 1), tags: ["z-last", "a-first", "m-middle"]),
            CancellationToken.None);

        Assert.True(saved.Id >= 101);
        var all = await new DbJobDescriptionService(_db).GetAllAsync(CancellationToken.None);
        Assert.Equal(13, all.Count);
        var found = all[0];
        Assert.Equal(saved.Id, found.Id);
        Assert.Equal(saved.Title, found.Title);
        Assert.Equal(saved.PostedOn, found.PostedOn);
        Assert.Equal(["z-last", "a-first", "m-middle"], found.Tags);
    }

    [Theory]
    [InlineData("", "Acme")]
    [InlineData("   ", "Acme")]
    [InlineData(null, "Acme")]
    [InlineData("Engineer", "")]
    [InlineData("Engineer", "  ")]
    [InlineData("Engineer", null)]
    public async Task Add_with_a_blank_title_or_company_throws_and_saves_nothing(string? title, string? company)
    {
        await _db.Database.MigrateAsync();
        var store = new DbJobDescriptionStore(_db);

        await Assert.ThrowsAnyAsync<ArgumentException>(() =>
            store.AddAsync(NewJob(title!, company!), CancellationToken.None));

        Assert.Empty(await new DbJobDescriptionService(_db).GetAllAsync(CancellationToken.None));
    }
}
