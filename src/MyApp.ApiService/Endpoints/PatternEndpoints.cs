using MyApp.ApiService.Services.Patterns.Decorator;
using MyApp.ApiService.Services.Patterns.Factory;

namespace MyApp.ApiService.Endpoints;

public static class PatternEndpoints
{
    public static IEndpointRouteBuilder MapPatternEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGet("/patterns/decorator", async (
            string? message,
            IDecoratedNotification notificationService,
            CancellationToken cancellationToken) =>
        {
            if (string.IsNullOrWhiteSpace(message))
            {
                return Results.BadRequest("The 'message' query parameter is required.");
            }

            var result = await notificationService.NotifyAsync(message, cancellationToken);
            return Results.Ok(result);
        })
        .WithName("DecoratorNotification");

        endpoints.MapGet("/patterns/factory", async (
            string? type,
            string? message,
            INotificationFactory notificationFactory,
            CancellationToken cancellationToken) =>
        {
            if (string.IsNullOrWhiteSpace(message))
            {
                return Results.BadRequest("The 'message' query parameter is required.");
            }

            var notificationService = notificationFactory.Create(type ?? "Email");
            var result = await notificationService.NotifyAsync(message, cancellationToken);
            return Results.Ok(result);
        })
        .WithName("FactoryNotification");

        return endpoints;
    }
}
