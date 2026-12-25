using MyApp.ApiService.Services.Jobs;

namespace MyApp.ApiService.Services.Cv;

// Offline stand-in for development and demos. The result depends only on the job.
public class MockCvGenerator : ICvGenerator
{
    public string Name => "mock";

    public Task<CvContent> GenerateAsync(byte[] pdf, JobDescription job, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();

        var cv = new CvContent(
            FullName: "Sample Candidate",
            Headline: job.Title,
            Contact: ["sample.candidate@example.com", "+00 000 000 000"],
            Summary: $"Sample summary written for the {job.Title} role at {job.Company}.",
            Skills: job.Tags,
            Experience:
            [
                new ExperienceItem(job.Title, "Example Company", "2022 – Present",
                [
                    "Sample highlight describing work relevant to this role.",
                    "Sample highlight describing a measurable result.",
                ]),
            ],
            Education: [new EducationItem("BSc Computer Science", "Example University", "2018 – 2022")],
            Additional: [new AdditionalSection("Languages", ["English"])],
            Gaps: ["Offline mock: your PDF was not read."]);

        return Task.FromResult(cv);
    }
}
