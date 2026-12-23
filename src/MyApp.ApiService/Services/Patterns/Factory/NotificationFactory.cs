using MyApp.ApiService.Services.Notifications;

namespace MyApp.ApiService.Services.Patterns.Factory;

public sealed class NotificationFactory : INotificationFactory
{
    private readonly IServiceProvider _serviceProvider;

    public NotificationFactory(IServiceProvider serviceProvider)
    {
        _serviceProvider = serviceProvider;
    }

    public INotificationServices Create(string type)
    {
        var serviceKey = string.Equals(type, "Sms", StringComparison.OrdinalIgnoreCase)
            ? "Sms"
            : "Email";

        return _serviceProvider.GetRequiredKeyedService<INotificationServices>(serviceKey);
    }
}
