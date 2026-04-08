# Requirements: Instagram Post Stats Fetcher

**Defined:** 2026-04-07
**Core Value:** Reliably fetch structured post data from Instagram at scale without getting rate-limited or banned.

## v1 Requirements

### Input

- [x] **INPUT-01**: Tool reads a text file with one entry per line (shortcodes or full Instagram URLs)
- [x] **INPUT-02**: Tool auto-detects whether each line is a shortcode or full URL and extracts the shortcode

### Authentication

- [x] **AUTH-01**: Tool prompts for Instagram username and password at startup
- [x] **AUTH-02**: Tool authenticates with Instagram via `instagram-private-api`

### Fetching

- [x] **FETCH-01**: Tool fetches post data for each shortcode using `instagram-private-api`
- [x] **FETCH-02**: Tool applies conservative delays between requests to avoid rate limiting
- [x] **FETCH-03**: Tool skips posts that fail to fetch (deleted, private, rate-limited) and logs warning to stderr

### Output

- [x] **OUT-01**: Tool outputs CSV to stdout with header row
- [x] **OUT-02**: Each row contains: Code, Position, Username, Is Verified, Media Type, Media URL, Caption, Likes, Comments, Reshares, Posted Date, Permalink, User Profile Picture

## v2 Requirements

### Resilience

- **RES-01**: Resume interrupted runs from where they left off
- **RES-02**: Retry failed fetches with exponential backoff

### Output Formats

- **FMT-01**: Optional JSON output format
- **FMT-02**: Formatted ASCII table for small runs

## Out of Scope

| Feature | Reason |
|---------|--------|
| Web UI / dashboard | CLI-only tool |
| Database storage | CSV stdout is sufficient, pipe to file |
| Scheduled/recurring runs | Manual execution only |
| Session persistence | Prompt credentials each run for simplicity |
| Post creation/interaction | Read-only tool |
| OAuth login | Not supported by instagram-private-api |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| INPUT-01 | Phase 1 | Complete |
| INPUT-02 | Phase 1 | Complete |
| AUTH-01 | Phase 2 | Complete |
| AUTH-02 | Phase 2 | Complete |
| FETCH-01 | Phase 2 | Complete |
| FETCH-02 | Phase 2 | Complete |
| FETCH-03 | Phase 2 | Complete |
| OUT-01 | Phase 3 | Complete |
| OUT-02 | Phase 3 | Complete |

**Coverage:**
- v1 requirements: 9 total
- Mapped to phases: 9
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-07*
*Last updated: 2026-04-07 after roadmap creation*
