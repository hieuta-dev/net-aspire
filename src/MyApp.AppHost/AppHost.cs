var builder = DistributedApplication.CreateBuilder(args);

var apiService = builder.AddDotnetProject("apiservice", "../MyApp.ApiService/MyApp.ApiService.csproj")
    .WithHttpHealthCheck("/health");

builder.AddNpmApp("angularfrontend", "../MyApp.Angular", "start")
    .WithHttpEndpoint(port: 4200, env: "PORT")
    .WithExternalHttpEndpoints()
    .WithReference(apiService)
    .WithEnvironment("API_SERVICE_URL", apiService.GetEndpoint("http"))
    .WaitFor(apiService);

builder.Build().Run();
