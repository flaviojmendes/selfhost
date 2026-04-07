# Phase 2: Auth & Fetch - Context

**Gathered:** 2026-04-07
**Status:** Ready for planning

<domain>
## Phase Boundary

Authenticate to Instagram via `instagram-private-api` and fetch raw post data for each shortcode with safe rate limiting and error handling. CSV output formatting is Phase 3.

</domain>

<decisions>
## Implementation Decisions

### Authentication
- **D-01:** Interactive credential prompts — ask username then password via readline (password input hidden)
- **D-02:** If Instagram sends a 2FA challenge, prompt user to enter the verification code from SMS/authenticator app
- **D-03:** On wrong username/password, let user re-enter credentials once; exit on second failure

### Rate Limiting
- **D-04:** Random delay between 3-5 seconds between each post fetch (looks human-like)
- **D-05:** Print progress counter to stderr after each fetch: "Fetching 42/350..."

### Fetch Strategy
- **D-06:** For carousel posts (multiple images/videos), return the URL of the first media item only
- **D-07:** Claude's discretion on which `instagram-private-api` method to use — whatever works best with the library (mediaInfo, shortcode endpoint, etc.)

### Error Handling
- **D-08:** No retry on fetch failures — skip the post immediately and warn to stderr
- **D-09:** Claude's discretion on rate limit error handling mid-run (pause/resume or stop gracefully)

### Claude's Discretion
- Which `instagram-private-api` method to use for fetching post data
- How to convert shortcode to media ID if needed by the chosen API method
- Rate limit error handling strategy (pause or stop)
- Exact error messages and warning format

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external specs — requirements fully captured in decisions above. The `instagram-private-api` npm package documentation is the primary reference for API methods.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `index.ts` — existing single-file CLI with `extractShortcode()` function and `main()` entry point
- `INSTAGRAM_URL_REGEX` and `SHORTCODE_REGEX` constants already defined
- `instagram-private-api` already in package.json dependencies

### Established Patterns
- Single file structure (D-02 from Phase 1) — all new code goes in index.ts
- TypeScript + CommonJS (D-01 from Phase 1)
- Errors/warnings go to stderr, data to stdout
- `process.exit(1)` for fatal errors

### Integration Points
- `main()` function in index.ts currently collects shortcodes into an array — auth and fetch logic integrates after shortcode extraction
- The fetched data (raw post objects) will be passed to Phase 3 for CSV formatting

</code_context>

<specifics>
## Specific Ideas

- Password prompt should mask input (asterisks or hidden) — standard CLI security practice
- Progress counter format: "Fetching 42/350..." to stderr so it doesn't pollute CSV output

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 02-auth-fetch*
*Context gathered: 2026-04-07*
