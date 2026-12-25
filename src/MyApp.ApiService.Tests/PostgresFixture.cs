using Microsoft.EntityFrameworkCore;
using MyApp.ApiService.Services.Jobs.Data;
using Npgsql;
using Testcontainers.PostgreSql;

namespace MyApp.ApiService.Tests;

// One PostgreSQL container for the whole run; every test gets its own empty database in it.
public sealed class PostgresFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder("postgres:17").Build();

    public Task InitializeAsync() => _container.StartAsync();

    public Task DisposeAsync() => _container.DisposeAsync().AsTask();

    // An empty database with no tables: the initializer has to create them.
    internal async Task<JobsDbContext> CreateEmptyDatabaseAsync()
    {
        var name = $"jobs_{Guid.NewGuid():N}";
        await using (var connection = new NpgsqlConnection(_container.GetConnectionString()))
        {
            await connection.OpenAsync();
            await using var command = connection.CreateCommand();
            command.CommandText = $"CREATE DATABASE {name}";
            await command.ExecuteNonQueryAsync();
        }

        var connectionString = new NpgsqlConnectionStringBuilder(_container.GetConnectionString())
        {
            Database = name,
            Pooling = false,
        }.ConnectionString;

        var options = new DbContextOptionsBuilder<JobsDbContext>().UseNpgsql(connectionString).Options;
        return new JobsDbContext(options);
    }
}

[CollectionDefinition(Name)]
public class PostgresCollection : ICollectionFixture<PostgresFixture>
{
    public const string Name = "postgres";
}
