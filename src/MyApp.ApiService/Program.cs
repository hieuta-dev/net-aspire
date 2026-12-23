using MyApp.ApiService.Endpoints;
using MyApp.ApiService.Services.Notifications;
using MyApp.ApiService.Services.Patterns.Decorator;
using MyApp.ApiService.Services.Patterns.Factory;

var builder = WebApplication.CreateBuilder(args);



builder.AddServiceDefaults();


builder.Services.AddProblemDetails();


builder.Services.AddKeyedScoped<INotificationServices, EmailNotificationServices>("Email");
builder.Services.AddKeyedScoped<INotificationServices, SmsNotificationServices>("Sms");
builder.Services.AddScoped<INotificationFactory, NotificationFactory>();
builder.Services.AddScoped<IDecoratedNotification>(serviceProvider =>
    new DecoratorNotificationService(
        serviceProvider.GetRequiredKeyedService<INotificationServices>("Email")));

builder.Services.AddOpenApi();


var app = builder.Build();


app.UseExceptionHandler();

app.MapNotificationEndpoints();
app.MapPatternEndpoints();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapDefaultEndpoints();

app.Run();

