# Contract

All tasks code against this file. Change it here first.

## Endpoint

`POST /api/cv/generate`, `multipart/form-data`

| Field | Type | Rule |
| --- | --- | --- |
| `file` | file | PDF, 1 byte to 5 MB, starts with `%PDF-` |
| `jobId` | text | a number that matches a job from `GET /api/jobs` |

200, `application/json`:

```json
{
  "jobId": 1,
  "jobTitle": "Senior .NET Engineer",
  "company": "Northwind Labs",
  "generator": "mock",
  "cv": {
    "fullName": "",
    "headline": "",
    "contact": [""],
    "summary": "",
    "skills": [""],
    "experience": [{ "title": "", "organization": "", "period": "", "highlights": [""] }],
    "education": [{ "qualification": "", "institution": "", "period": "" }],
    "additional": [{ "heading": "", "items": [""] }],
    "gaps": [""]
  }
}
```

`generator` is `"mock"` or `"claude"`. All fields are present; unknown text is `""` and empty lists are `[]`. `gaps` lists what the job asks for that the CV does not show; it is shown on screen and never printed.

Errors are JSON strings (`application/json`), like the existing endpoints:

| Status | When | Body |
| --- | --- | --- |
| 400 | no file or empty | `"A PDF file is required."` |
| 400 | over 5 MB | `"The file must be 5 MB or smaller."` |
| 400 | not a PDF | `"The file must be a PDF."` |
| 400 | `jobId` missing or not a number | `"A valid jobId is required."` |
| 404 | unknown `jobId` | `"Job not found."` |
| 422 | `CvRejectedException` | the exception message |
| 502 | `CvGenerationException` | `"Unable to generate the CV right now."` |

## C# types (`Services/Cv/`)

```csharp
public record ExperienceItem(string Title, string Organization, string Period, IReadOnlyList<string> Highlights);
public record EducationItem(string Qualification, string Institution, string Period);
public record AdditionalSection(string Heading, IReadOnlyList<string> Items);
public record CvContent(
    string FullName, string Headline, IReadOnlyList<string> Contact, string Summary,
    IReadOnlyList<string> Skills, IReadOnlyList<ExperienceItem> Experience,
    IReadOnlyList<EducationItem> Education, IReadOnlyList<AdditionalSection> Additional,
    IReadOnlyList<string> Gaps);
public record GeneratedCv(int JobId, string JobTitle, string Company, string Generator, CvContent Cv);

public interface ICvGenerator
{
    string Name { get; } // "mock" or "claude"
    Task<CvContent> GenerateAsync(byte[] pdf, JobDescription job, CancellationToken cancellationToken);
}

public class CvRejectedException(string message) : Exception(message);
public class CvGenerationException(string message, Exception? inner = null) : Exception(message, inner);
```

## TypeScript types (`pages/generate-cv/cv.models.ts`)

Interfaces `ExperienceItem`, `EducationItem`, `AdditionalSection`, `CvContent`, `GeneratedCv` with the camelCase names above; `generator: 'mock' | 'claude'`.

## Components

`app-cv-preview` (`CvPreviewComponent`) takes one required input, `cv: GeneratedCv`.

## Configuration

`Cv:Generator` = `Mock` (default) or `Claude`, ignoring case. Claude mode is opt-in, so a key in the environment never sends CVs out by accident. It needs `ANTHROPIC_API_KEY`.
