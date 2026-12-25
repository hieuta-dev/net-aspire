# T6: Integration

**Goal:** prove the whole feature works and document it.

**Needs:** T1 to T5. **Owns:** `CLAUDE.md`.

**Steps:**
1. `nvm use 24.24.0`, then `dotnet build src/MyApp.ApiService`, `npm run build`, `npm test -- --watch=false`.
2. Run the API and `npm start`. Use `curl -F` through the proxy for 200 and each 400 and 404 case.
3. Playwright on `/generate-cv`: upload, select, generate; light and dark at 1440, 900 and 390px; print preview; refresh keeps the page.
4. One real run with `Cv__Generator=Claude` and `ANTHROPIC_API_KEY`. Compare the result with the source CV for invented facts, and try a non-CV PDF (422). This costs money, so get approval first.
5. Add the endpoint, page and `Cv:Generator` setting to `CLAUDE.md`.
