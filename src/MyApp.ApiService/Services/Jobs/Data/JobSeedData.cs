namespace MyApp.ApiService.Services.Jobs.Data;

internal static class JobSeedData
{
    // Builds new objects on each call, because EF Core tracks them.
    // Newest first. The jobs page sizes tiles by position, so 1 and 7 have longer summaries.
    public static List<JobEntity> Create() =>
    [
        Job(1, "Senior .NET Engineer", "Northwind Labs", "Remote", "Full-time", "$130k – $160k",
            "Own the services behind our order platform, from API design to production telemetry. You will shape how a small team builds with .NET Aspire, review designs, mentor two engineers and keep deployments boring. We value clear writing, small pull requests and software that is easy to operate at three in the morning.",
            ["C#", ".NET", "Aspire", "PostgreSQL"], new DateOnly(2026, 12, 22)),
        Job(2, "Frontend Developer", "Lumen Studio", "Berlin", "Full-time", "€65k – €80k",
            "Build accessible Angular interfaces for a design tool used by small agencies.",
            ["Angular", "TypeScript"], new DateOnly(2026, 12, 21)),
        Job(3, "QA Engineer", "Harbor Freight Systems", "Ho Chi Minh City", "Full-time", "$30k – $42k",
            "Plan and automate end-to-end tests for a logistics dashboard.",
            ["Playwright", "CI"], new DateOnly(2026, 12, 19)),
        Job(4, "DevOps Engineer", "Cobalt Cloud", "Singapore", "Full-time", "S$100k – S$130k",
            "Run our container platform and delivery pipelines. Improve observability, cut build times and help product teams ship safely several times a day.",
            ["Docker", "Kubernetes", "OpenTelemetry"], new DateOnly(2026, 12, 18)),
        Job(5, "Product Designer", "Fernway", "London", "Contract", "£450 – £550 / day",
            "Turn research into flows and prototypes for a travel booking app.",
            ["Figma", "Research"], new DateOnly(2026, 12, 16)),
        Job(6, "Data Analyst", "Quarry Analytics", "Hanoi", "Full-time", "$28k – $36k",
            "Answer product questions with SQL and clear, honest charts.",
            ["SQL", "Python"], new DateOnly(2026, 12, 15)),
        Job(7, "Staff Backend Engineer", "Meridian Payments", "Remote (APAC)", "Full-time", "$150k – $185k",
            "Lead the redesign of our settlement pipeline so it can handle ten times the volume without losing a single transaction. You will set technical direction across three teams, turn vague risks into concrete plans, and stay close enough to the code to know where it hurts. Experience with event-driven systems and careful migrations matters more than any particular language.",
            ["Distributed systems", "Kafka", "C#", "SQL"], new DateOnly(2026, 12, 12)),
        Job(8, "Mobile Developer", "Pocket Orchard", "Da Nang", "Full-time", "$35k – $50k",
            "Ship features in our iOS and Android gardening app, from offline sync to push notifications, alongside one designer and two engineers.",
            ["Swift", "Kotlin"], new DateOnly(2026, 12, 10)),
        Job(9, "Support Engineer", "Brightline", "Manila", "Full-time", "$24k – $32k",
            "Help customers debug integrations and turn repeat issues into fixes.",
            ["REST", "Logs"], new DateOnly(2026, 12, 8)),
        Job(10, "Technical Writer", "Papertrail Docs", "Remote", "Part-time", "$40 – $55 / hour",
            "Write API guides and tutorials developers can follow on the first try.",
            ["Markdown", "OpenAPI"], new DateOnly(2026, 12, 5)),
        Job(11, "Security Engineer", "Ironwood", "Tokyo", "Full-time", "¥10M – ¥13M",
            "Threat-model new features and harden our identity services.",
            ["OAuth", "AppSec"], new DateOnly(2026, 12, 3)),
        Job(12, "Software Intern", "Northwind Labs", "Ho Chi Minh City", "Internship", "$700 / month",
            "Learn by shipping small features with a mentor on the platform team.",
            ["C#", "Git"], new DateOnly(2026, 12, 1)),
    ];

    private static JobEntity Job(
        int id, string title, string company, string location, string employmentType,
        string salaryRange, string summary, string[] tags, DateOnly postedOn) => new()
    {
        Id = id,
        Title = title,
        Company = company,
        Location = location,
        EmploymentType = employmentType,
        SalaryRange = salaryRange,
        Summary = summary,
        Tags = [.. tags],
        PostedOn = postedOn,
    };
}
