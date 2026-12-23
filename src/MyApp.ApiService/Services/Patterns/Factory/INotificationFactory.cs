using MyApp.ApiService.Services.Notifications;

namespace MyApp.ApiService.Services.Patterns.Factory;

public interface INotificationFactory
{
    INotificationServices Create(string type);
}
