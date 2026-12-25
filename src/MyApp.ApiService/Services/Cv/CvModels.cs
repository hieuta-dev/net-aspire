namespace MyApp.ApiService.Services.Cv;

public record ExperienceItem(string Title, string Organization, string Period, IReadOnlyList<string> Highlights);

public record EducationItem(string Qualification, string Institution, string Period);

public record AdditionalSection(string Heading, IReadOnlyList<string> Items);

public record CvContent(
    string FullName, string Headline, IReadOnlyList<string> Contact, string Summary,
    IReadOnlyList<string> Skills, IReadOnlyList<ExperienceItem> Experience,
    IReadOnlyList<EducationItem> Education, IReadOnlyList<AdditionalSection> Additional,
    IReadOnlyList<string> Gaps);

public record GeneratedCv(int JobId, string JobTitle, string Company, string Generator, CvContent Cv);
