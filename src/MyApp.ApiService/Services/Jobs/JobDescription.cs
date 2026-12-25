namespace MyApp.ApiService.Services.Jobs;

public record JobDescription(
    int Id,
    string Title,
    string Company,
    string Location,
    string EmploymentType,
    string SalaryRange,
    string Summary,
    IReadOnlyList<string> Tags,
    DateOnly PostedOn);
