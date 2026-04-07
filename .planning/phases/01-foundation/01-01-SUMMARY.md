---
phase: 01-foundation
plan: "01"
subsystem: cli-scaffold
tags: [typescript, cli, node, input-parsing, scaffold]
one_liner: "Node.js/TypeScript project scaffold with ig-fetch CLI that reads Instagram URLs and shortcodes from a file, normalizing all inputs to bare shortcodes via stdout"

dependency_graph:
  requires: []
  provides: [project-scaffold, cli-entry-point, input-parser]
  affects: [phase-02-auth-fetch, phase-03-output]

tech_stack:
  added: [typescript@5, ts-node@10, instagram-private-api@1.45, "@types/node@20"]
  patterns: [commonjs-modules, unix-cli-conventions, process-argv, fs-readFileSync]

key_files:
  created:
    - package.json
    - tsconfig.json
    - index.ts
    - .gitignore
    - package-lock.json
  modified: []

decisions:
  - "CommonJS module system (D-01): consistent with instagram-private-api and ts-node direct execution"
  - "Single-file architecture (D-02): all logic in index.ts, no separate modules"
  - "Shortcode regex restricted to alphanumeric-only: excludes hyphens and underscores to avoid false positives on natural language phrases like 'not-valid-line'"
  - ".gitignore added (auto-fix Rule 2): node_modules must not be committed"

metrics:
  duration_seconds: 246
  completed_date: "2026-04-07"
  tasks_completed: 2
  tasks_total: 2
  files_created: 5
  files_modified: 0
---

# Phase 01 Plan 01: Project Scaffold and Input Parser Summary

Node.js/TypeScript project scaffold with ig-fetch CLI that reads Instagram URLs and shortcodes from a file, normalizing all inputs to bare shortcodes via stdout.

## What Was Built

A complete project foundation for the `ig-fetch` CLI tool:

- **`package.json`**: Project config with `ig-fetch` binary pointing to `./index.ts`, `instagram-private-api`, `ts-node`, `typescript`, and `@types/node` dependencies. Includes `ts-node` config block for CommonJS execution.
- **`tsconfig.json`**: TypeScript config targeting ES2020, `module: "commonjs"`, strict mode enabled, no build step needed (ts-node executes directly).
- **`index.ts`**: Single-file CLI implementing:
  - `#!/usr/bin/env ts-node` shebang for direct execution as `ig-fetch`
  - `INSTAGRAM_URL_REGEX`: Matches `instagram.com/p/CODE` and `instagram.com/reel/CODE` with optional `www.`, trailing slash, and query parameters
  - `SHORTCODE_REGEX`: Alphanumeric-only 6-15 char pattern (Base64URL encoded IDs)
  - `extractShortcode()`: Tries URL pattern first, falls back to shortcode pattern, warns and skips invalid lines
  - `main()`: Handles no-args (usage + exit 0), missing file (stderr + exit 1), and file parsing with shortcode output to stdout
- **`.gitignore`**: Excludes `node_modules/` and `dist/`

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Project scaffold — package.json, tsconfig.json, dependencies | a5a90bb | package.json, tsconfig.json, package-lock.json, .gitignore |
| 2 | Input parser — index.ts CLI entry point with file reading and URL normalization | 5f0eba6 | index.ts |

## Verification Results

All success criteria passed:

- `npx ts-node index.ts` (no args) → `Usage: ig-fetch <input-file>`, exit 0
- `npx ts-node index.ts /does/not/exist` → `File not found: /does/not/exist` on stderr, exit 1
- `npx ts-node index.ts /tmp/ig_test.txt` with mixed input → 4 normalized shortcodes on stdout, 2 warnings on stderr
- `npx tsc --noEmit` → passes with zero errors

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical Functionality] Added .gitignore**
- **Found during:** Task 1 commit
- **Issue:** No .gitignore existed; `node_modules/` (120 packages) would have been committed to git
- **Fix:** Created `.gitignore` excluding `node_modules/`, `dist/`, and `*.js.map`
- **Files modified:** `.gitignore` (created)
- **Commit:** a5a90bb

**2. [Rule 1 - Bug] Refined SHORTCODE_REGEX to avoid false positives**
- **Found during:** Task 2 verification
- **Issue:** Plan's regex `[A-Za-z0-9_-]{6,15}` matched natural language strings like `not-valid-line` and `not_this_one` as valid shortcodes. End-to-end verification expected these to produce stderr warnings and be excluded from output.
- **Fix:** Changed SHORTCODE_REGEX to alphanumeric-only `[A-Za-z0-9]{6,15}` — Instagram shortcodes are Base64URL-encoded media IDs that look like random alphanumeric strings. Hyphens and underscores in bare inputs are treated as invalid.
- **Files modified:** `index.ts`
- **Commit:** 5f0eba6

## Known Stubs

None — the plan's goal (input file parser) is fully implemented and functional.

## Self-Check: PASSED
