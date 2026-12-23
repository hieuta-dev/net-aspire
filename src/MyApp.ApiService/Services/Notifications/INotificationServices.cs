namespace MyApp.ApiService.Services.Notifications;

public interface INotificationServices
{
    Task<string> NotifyAsync(string message, CancellationToken cancellationToken = default);
}