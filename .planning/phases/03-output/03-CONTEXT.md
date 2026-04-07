# Phase 3: Output - Context

**Gathered:** 2026-04-07
**Status:** Ready for planning

<domain>
## Phase Boundary

Transform the fetched `PostData[]` array into a well-formed CSV output on stdout with all 13 required columns. This completes the end-to-end pipeline: input file -> authentication -> fetch -> CSV output.

</domain>

<decisions>
## Implementation Decisions

### CSV Formatting
- **D-01:** RFC 4180 standard CSV escaping — fields containing commas, newlines, or quotes are wrapped in double quotes; internal quotes are doubled
- **D-02:** No external CSV library — implement RFC 4180 escaping inline (keeps zero new dependencies)
- **D-03:** ISO 8601 date format for Posted Date column (e.g., `2026-04-07T14:30:00Z`)
- **D-04:** Boolean values as lowercase `true`/`false` strings

### Column Ordering & Naming
- **D-05:** Exact header names from OUT-02: Code, Position, Username, Is Verified, Media Type, Media URL, Caption, Likes, Comments, Reshares, Posted Date, Permalink, User Profile Picture
- **D-06:** Column order matches OUT-02 specification exactly (same order as D-05)

### End-to-End Wiring
- **D-07:** Collect-then-output — `fetchAllPosts` returns full `PostData[]`, then CSV is generated from the array and written to stdout
- **D-08:** Empty results (all posts failed) — output header row only with no data rows, write warning to stderr
- **D-09:** Replace the existing `TODO (Phase 3)` block at line 351 of index.ts with CSV generation logic

### Claude's Discretion
- RFC 4180 escaping implementation details (helper function design)
- How PostData fields map to CSV columns (straightforward from interface)
- Final stderr summary message format after CSV output

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external specs — requirements fully captured in decisions above

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PostData` interface (index.ts:174-188) — already defines all 13 fields needed for CSV columns
- `fetchAllPosts()` (index.ts:250-308) — returns `PostData[]` ready for CSV conversion
- `main()` (index.ts:310-355) — has the TODO placeholder at line 351 where CSV output should go

### Established Patterns
- Single file structure — all code in index.ts (Phase 1, D-02)
- TypeScript + CommonJS (Phase 1, D-01)
- Errors/warnings to stderr, data to stdout
- No external dependencies beyond instagram-private-api and ts-node

### Integration Points
- `main()` receives `posts: PostData[]` from `fetchAllPosts()` — CSV generation replaces the TODO at line 351
- Output goes to `process.stdout.write()` for piping compatibility (`ig-fetch posts.txt > out.csv`)

</code_context>

<specifics>
## Specific Ideas

- Tool should work with standard Unix piping: `npx ts-node index.ts posts.txt > output.csv`
- CSV should open correctly in Excel, Google Sheets, and be parseable by programmatic CSV readers
- Captions can contain any Unicode characters, newlines, commas, quotes — RFC 4180 handles all of these

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 03-output*
*Context gathered: 2026-04-07*
