# Roadmap: Instagram Post Stats Fetcher

## Overview

A small CLI pipeline built in three phases: set up the project and input parsing, wire up authentication and post fetching with safe rate limiting, then connect CSV output to make the full tool functional end-to-end.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation** - Project scaffolding and input file parsing (completed 2026-04-07)
- [ ] **Phase 2: Auth & Fetch** - Instagram authentication and post data fetching with rate limiting
- [ ] **Phase 3: Output** - CSV generation wired end-to-end into a working tool

## Phase Details

### Phase 1: Foundation
**Goal**: The project exists and can read an input file, detecting shortcodes and full URLs
**Depends on**: Nothing (first phase)
**Requirements**: INPUT-01, INPUT-02
**Success Criteria** (what must be TRUE):
  1. Running the tool with a text file of shortcodes and URLs produces a parsed list of shortcodes without errors
  2. Lines with full Instagram URLs (e.g. `https://www.instagram.com/p/ABC123/`) are normalized to shortcodes
  3. Lines that are already shortcodes pass through unchanged
**Plans**: 1 plan

Plans:
- [x] 01-01-PLAN.md — Project scaffold + input file parser (package.json, tsconfig.json, index.ts)

### Phase 2: Auth & Fetch
**Goal**: The tool can authenticate to Instagram and retrieve raw post data for each shortcode safely
**Depends on**: Phase 1
**Requirements**: AUTH-01, AUTH-02, FETCH-01, FETCH-02, FETCH-03
**Success Criteria** (what must be TRUE):
  1. Tool prompts for Instagram username and password at startup before fetching begins
  2. Tool successfully authenticates via `instagram-private-api` and proceeds to fetch
  3. Tool applies a delay between each post fetch (visible pause or log message confirms it)
  4. Posts that fail to fetch (deleted, private, or rate-limited) are skipped and a warning is written to stderr; the run continues
**Plans**: 2 plans

Plans:
- [x] 02-01-PLAN.md — Credential prompting and Instagram login with 2FA/challenge handling
- [ ] 02-02-PLAN.md — Post fetching with rate limiting, progress output, and error handling

### Phase 3: Output
**Goal**: The tool outputs a well-formed CSV to stdout with all 13 required columns, usable end-to-end
**Depends on**: Phase 2
**Requirements**: OUT-01, OUT-02
**Success Criteria** (what must be TRUE):
  1. Running the tool produces CSV on stdout with a correct header row as first line
  2. Each fetched post produces exactly one CSV row with all 13 columns: Code, Position, Username, Is Verified, Media Type, Media URL, Caption, Likes, Comments, Reshares, Posted Date, Permalink, User Profile Picture
  3. Output can be piped to a file (`node index.js posts.txt > out.csv`) and opened in a spreadsheet application without errors
**Plans**: 1 plan

Plans:
- [ ] 03-01-PLAN.md — CSV generation and end-to-end output wiring

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 1/1 | Complete   | 2026-04-07 |
| 2. Auth & Fetch | 1/2 | In Progress|  |
| 3. Output | 0/? | Not started | - |
