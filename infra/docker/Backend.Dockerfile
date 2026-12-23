FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_HTTP_PORTS=8080

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["src/MyApp.ApiService/MyApp.ApiService.csproj", "MyApp.ApiService/"]
COPY ["src/MyApp.ServiceDefaults/MyApp.ServiceDefaults.csproj", "MyApp.ServiceDefaults/"]
RUN dotnet restore "MyApp.ApiService/MyApp.ApiService.csproj"

COPY src/MyApp.ApiService/ MyApp.ApiService/
COPY src/MyApp.ServiceDefaults/ MyApp.ServiceDefaults/
WORKDIR /src/MyApp.ApiService
RUN dotnet publish "MyApp.ApiService.csproj" \
    --configuration Release \
    --no-restore \
    --output /app/publish \
    /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "MyApp.ApiService.dll"]