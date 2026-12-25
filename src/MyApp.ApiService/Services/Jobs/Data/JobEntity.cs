namespace MyApp.ApiService.Services.Jobs.Data;

// The table shape. JobDescription is the API shape; this is the only place that maps between them.
internal class JobEntity
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public string Company { get; set; } = "";
    public string Location { get; set; } = "";
    public string EmploymentType { get; set; } = "";
    public string SalaryRange { get; set; } = "";
    public string Summary { get; set; } = "";
    public List<string> Tags { get; set; } = [];
    public DateOnly PostedOn { get; set; }

    public JobDescription ToJobDescription() =>
        new(Id, Title, Company, Location, EmploymentType, SalaryRange, Summary, Tags.ToArray(), PostedOn);

    public static JobEntity FromNew(NewJobDescription job) => new()
    {
        Title = job.Title,
        Company = job.Company,
        Location = job.Location,
        EmploymentType = job.EmploymentType,
        SalaryRange = job.SalaryRange,
        Summary = job.Summary,
        Tags = [.. job.Tags],
        PostedOn = job.PostedOn,
    };
}
