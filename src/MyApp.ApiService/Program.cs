using MyApp.ApiService.Endpoints;
using MyApp.ApiService.Services.Cv;
using MyApp.ApiService.Services.Jobs;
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

builder.Services.AddSingleton<IJobDescriptionService, InMemoryJobDescriptionService>();

// Claude sends the uploaded CV to Anthropic, so it is used only when asked for by name.
if (string.Equals(builder.Configuration["Cv:Generator"], "Claude", StringComparison.OrdinalIgnoreCase))
{
    builder.Services.AddSingleton<ICvGenerator, ClaudeCvGenerator>();
}
else
{
    builder.Services.AddSingleton<ICvGenerator, MockCvGenerator>();
}

builder.Services.AddOpenApi();


var app = builder.Build();


app.UseExceptionHandler();

app.MapNotificationEndpoints();
app.MapPatternEndpoints();
app.MapJobEndpoints();
app.MapCvEndpoints();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapDefaultEndpoints();

app.Run();

