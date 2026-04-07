# Phase 1: Foundation - Context

**Gathered:** 2026-04-07
**Status:** Ready for planning

<domain>
## Phase Boundary

Set up the Node.js project and build an input file parser that reads a text file of Instagram shortcodes and/or full URLs, normalizes each line to a shortcode, and outputs a parsed list. Authentication, fetching, and CSV output are separate phases.

</domain>

<decisions>
## Implementation Decisions

### Project Setup
- **D-01:** TypeScript with CommonJS module system
- **D-02:** Single file structure (index.ts) — no separate modules
- **D-03:** npm as package manager
- **D-04:** No build step needed — use ts-node for direct execution

### CLI Invocation
- **D-05:** Named binary `ig-fetch` configured in package.json `bin` field
- **D-06:** No arguments → print usage message ("Usage: ig-fetch <input-file>") and exit
- **D-07:** Non-existent file → print "File not found: <path>" to stderr and exit code 1

### Input Parsing
- **D-08:** Blank lines and whitespace-only lines are skipped silently
- **D-09:** Recognize all common Instagram URL patterns: instagram.com/p/CODE, instagram.com/reel/CODE, with/without www, with/without trailing slash, with/without query parameters
- **D-10:** Invalid lines (not a recognized URL or shortcode) are skipped with a warning to stderr; processing continues

### Claude's Discretion
- Exact regex patterns for URL matching
- ts-node configuration details
- Package.json metadata (description, version, etc.)
- How shortcodes are validated (length, character set)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external specs — requirements fully captured in decisions above

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- None — greenfield project

### Established Patterns
- None — first phase establishes patterns

### Integration Points
- This phase creates the project scaffold that Phase 2 (Auth & Fetch) and Phase 3 (Output) build upon

</code_context>

<specifics>
## Specific Ideas

- Binary should feel like a standard Unix CLI tool (exit codes, stderr for errors, stdout for data)
- instagram-private-api is the required package — must be in dependencies

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-foundation*
*Context gathered: 2026-04-07*
