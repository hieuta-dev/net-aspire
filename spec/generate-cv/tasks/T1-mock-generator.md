# T1: Mock generator

**Goal:** an offline generator for development and demos.

**Needs:** T0. **Owns:** `Services/Cv/MockCvGenerator.cs`.

**Steps:**
- `Name` is `"mock"`.
- It cannot read the PDF. Return a sample CV for "Sample Candidate", with headline from the job title and skills from the job tags.
- Put `"Offline mock: your PDF was not read."` in `gaps`.
- Honor the `CancellationToken`. Do not block.

**Done when:** the API builds, and the same job always gives the same result.
