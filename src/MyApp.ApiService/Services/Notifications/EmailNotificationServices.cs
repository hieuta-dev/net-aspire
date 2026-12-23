namespace MyApp.ApiService.Services.Notifications;

public sealed class EmailNotificationServices : INotificationServices
{
    public Task<string> NotifyAsync(string message, CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(message);

        return Task.FromResult($"Mock email notification sent: {message}");
    }
}