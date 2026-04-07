# Instagram Post Stats Fetcher

## What This Is

A Node.js CLI tool that takes a file of Instagram post URLs or shortcodes, authenticates via `instagram-private-api`, fetches detailed stats for each post, and outputs structured CSV to stdout. Designed for bulk lookups of hundreds of posts with safe rate limiting.

## Core Value

Reliably fetch structured post data from Instagram at scale without getting rate-limited or banned.

## Requirements

### Validated

- ✓ Read input file containing Instagram shortcodes or full URLs (one per line, handles both formats) — Phase 1
- ✓ Authenticate to Instagram via interactive credential prompt at startup — Phase 2
- ✓ Fetch post data for each entry using `instagram-private-api` — Phase 2
- ✓ Safe rate limiting with long delays between requests to minimize ban risk — Phase 2
- ✓ Skip failed fetches (deleted, private, rate-limited posts) with warnings to stderr — Phase 2

- ✓ Output CSV to stdout with 13 columns: Code, Position, Username, Is Verified, Media Type, Media URL, Caption, Likes, Comments, Reshares, Posted Date, Permalink, User Profile Picture — Phase 3
- ✓ Handle hundreds of posts in a single run (rate limiting + error handling support bulk runs) — Phase 2+3

### Active

None — all v1 requirements validated.

### Out of Scope

- Dashboard or web UI — CLI-only tool
- Database storage — stdout CSV is the output, pipe to file if needed
- Scheduled/recurring runs — manual execution only
- OAuth or session persistence — prompt credentials each run
- Post creation or interaction — read-only tool

## Context

- Uses `instagram-private-api` npm package for unofficial Instagram API access
- Instagram aggressively rate-limits automated access; safe delays are critical
- The tool is a personal utility for bulk post data extraction
- Input is a flat text file; output is CSV to stdout for piping/redirection

## Constraints

- **Package**: Must use `instagram-private-api` — user's chosen library
- **Auth**: Prompt for credentials each run (no stored secrets)
- **Rate limiting**: Conservative/safe approach — prioritize account safety over speed
- **Runtime**: Node.js (npm ecosystem)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| CSV to stdout | Simplest output for piping, redirecting, or opening in Excel | Implemented Phase 3 (RFC 4180, ISO 8601 dates) |
| Prompt auth each run | No stored credentials, simpler security model | Implemented Phase 2 |
| Safe & slow rate limiting | Account safety over speed for hundreds of posts | Implemented Phase 2 (3-5s random delay) |
| Skip & log on errors | Don't halt bulk runs for individual failures | Implemented Phase 2 |
| skipLibCheck in tsconfig | instagram-private-api ships broken type declarations | Phase 2 auto-fix |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd:transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-07 after Phase 3 completion (all v1 phases complete)*
