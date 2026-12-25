# T3: API endpoint

**Goal:** `POST /api/cv/generate` as in `contract.md`.

**Needs:** T0. **Owns:** `Endpoints/CvEndpoints.cs`, `Program.cs`, `appsettings.json`, `MyApp.ApiService.http`.

**Steps:**
- `MapCvEndpoints`, in the style of `JobEndpoints.cs`.
- Bind `IFormFile? file` and `[FromForm] string? jobId`, and parse `jobId` by hand so bad values get the string error body.
- Add `.DisableAntiforgery()`; minimal API form endpoints require it otherwise, and there is no cookie auth to protect.
- Find the job with `IJobDescriptionService.GetAllAsync`. Do not change that interface.
- Map the two exceptions to 422 and 502, and log the 502 cause without CV content.
- In `Program.cs`, register one `ICvGenerator` from `Cv:Generator` and call `app.MapCvEndpoints()`.

**Done when:** with the T0 stubs the API builds and every 400 and 404 case answers as specified; with T1 merged a valid request returns 200.
