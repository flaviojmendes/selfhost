# Phase 1: Foundation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-07
**Phase:** 01-foundation
**Areas discussed:** Project setup, CLI invocation, Input parsing

---

## Project Setup

### Language

| Option | Description | Selected |
|--------|-------------|----------|
| JavaScript (Recommended) | Simpler for a CLI utility — no build step, direct node execution | |
| TypeScript | Type safety, but adds tsconfig/build complexity for a small tool | ✓ |

**User's choice:** TypeScript
**Notes:** None

### Module System

| Option | Description | Selected |
|--------|-------------|----------|
| CommonJS (Recommended) | instagram-private-api uses CJS — avoids interop issues | ✓ |
| ESM | Modern imports, but may need CJS compat for instagram-private-api | |

**User's choice:** CommonJS
**Notes:** None

### Code Structure

| Option | Description | Selected |
|--------|-------------|----------|
| Single file | Everything in index.ts — simplest for a small CLI tool | ✓ |
| Modular | Separate files: input parser, fetcher, formatter — easier to test/maintain | |

**User's choice:** Single file
**Notes:** None

### Package Manager

| Option | Description | Selected |
|--------|-------------|----------|
| npm | Default, no extra install needed | ✓ |
| pnpm | Faster, disk-efficient | |
| yarn | Yarn classic or berry | |

**User's choice:** npm
**Notes:** None

---

## CLI Invocation

### Run Command

| Option | Description | Selected |
|--------|-------------|----------|
| npx ts-node index.ts | Direct execution with ts-node, no build step | |
| npm start -- <file> | npm script wrapper | |
| Named binary | Configure bin in package.json (e.g., ig-stats <file>) | ✓ |

**User's choice:** Named binary
**Notes:** None

### Binary Name

| Option | Description | Selected |
|--------|-------------|----------|
| ig-stats | Short, descriptive | |
| ig-fetch | Emphasizes the fetching action | ✓ |
| insta-stats | More readable | |

**User's choice:** ig-fetch
**Notes:** None

### No Arguments Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Usage message | Print usage: 'Usage: ig-stats <input-file>' and exit | ✓ |
| Read stdin | Read shortcodes from stdin if no file given | |
| You decide | Claude's discretion | |

**User's choice:** Usage message
**Notes:** None

### Bad File Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Error and exit | Print 'File not found: <path>' to stderr and exit code 1 | ✓ |
| You decide | Claude's discretion | |

**User's choice:** Error and exit
**Notes:** None

---

## Input Parsing

### Blank Lines

| Option | Description | Selected |
|--------|-------------|----------|
| Skip silently | Ignore blank lines and whitespace-only lines | ✓ |
| You decide | Claude's discretion | |

**User's choice:** Skip silently
**Notes:** None

### URL Formats

| Option | Description | Selected |
|--------|-------------|----------|
| All common formats | instagram.com/p/CODE, instagram.com/reel/CODE, with/without www, trailing slash, query params | ✓ |
| Just /p/ links | Only instagram.com/p/CODE format | |
| You decide | Claude's discretion | |

**User's choice:** All common formats
**Notes:** None

### Invalid Lines

| Option | Description | Selected |
|--------|-------------|----------|
| Skip & warn | Skip the line, print warning to stderr, continue | ✓ |
| Fail | Exit with error on first invalid line | |
| You decide | Claude's discretion | |

**User's choice:** Skip & warn
**Notes:** None

---

## Claude's Discretion

- Exact regex patterns for URL matching
- ts-node configuration details
- Package.json metadata
- Shortcode validation rules

## Deferred Ideas

None — discussion stayed within phase scope
