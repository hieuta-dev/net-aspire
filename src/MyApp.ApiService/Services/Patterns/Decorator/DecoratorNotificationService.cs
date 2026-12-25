using MyApp.ApiService.Services.Notifications;

namespace MyApp.ApiService.Services.Patterns.Decorator;

public sealed class DecoratorNotificationService : IDecoratedNotification
{
    private readonly INotificationServices _inner;

    public DecoratorNotificationService(INotificationServices inner)
    {
        _inner = inner;
    }

    public Task<string> NotifyAsync(string message, CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(message);

        var innerResult = _inner.NotifyAsync(message).Result;
        return Task.FromResult($"[Decorator] {innerResult}");
    }
}
