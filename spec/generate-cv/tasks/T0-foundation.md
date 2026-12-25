# T0: Foundation

**Goal:** shared types and stubs, so T1 to T5 can start independently.

**Needs:** the Jobs feature committed.

**Owns (creates):**
- `src/MyApp.ApiService/Services/Cv/CvModels.cs`, `ICvGenerator.cs`, `CvExceptions.cs`
- stubs `Services/Cv/MockCvGenerator.cs`, `ClaudeCvGenerator.cs` (implement `ICvGenerator`, throw `NotImplementedException`, parameterless)
- `src/MyApp.Angular/src/app/pages/generate-cv/cv.models.ts`
- stub `pages/generate-cv/cv-preview.component.ts` (selector `app-cv-preview`, required input `cv`)

**Steps:** write the types exactly as in `contract.md`.

**Done when:** `dotnet build src/MyApp.ApiService` and `npm run build` pass.
