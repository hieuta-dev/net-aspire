using MyApp.ApiService.Services.Notifications;
using Microsoft.Extensions.DependencyInjection;

namespace MyApp.ApiService.Endpoints;

public static class NotificationEndpoints
{
    public static IEndpointRouteBuilder MapNotificationEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints. Map Get("/notify", async (
            string? message,
            string? type,
            IServiceProvider serviceProvider,
            CancellationToken cancellationToken) =>
        {
            if (string.IsNullOrWhiteSpace(message))
            {
                return Results.BadRequest("The 'message' query parameter is required.");
            }

            var serviceKey = string.Equals(type, "Sms", StringComparison.OrdinalIgnoreCase)
                ? "Sms"
                : "Email";

            var notificationService = serviceProvider.GetRequiredKeyedService<INotificationServices>(serviceKey);
            var result = await notificationService.NotifyAsync(message, cancellationToken);
            return Results.Ok(result);
        })
        .WithName("Notify");

        return endpoints;
    }
}
