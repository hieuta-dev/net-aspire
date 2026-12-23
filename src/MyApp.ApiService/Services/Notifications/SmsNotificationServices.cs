namespace MyApp.ApiService.Services.Notifications;

public sealed class SmsNotificationServices : INotificationServices
{
    public Task<string> NotifyAsync(string message, CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(message);

        return Task.FromResult($"Mock SMS notification sent: {message}");
    }
}