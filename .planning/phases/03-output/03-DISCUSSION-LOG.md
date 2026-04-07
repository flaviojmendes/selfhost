# Phase 3: Output - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-07
**Phase:** 03-output
**Areas discussed:** CSV formatting, Column ordering & naming, End-to-end wiring

---

## CSV Formatting

### Q1: Special character handling

| Option | Description | Selected |
|--------|-------------|----------|
| RFC 4180 standard | Wrap fields with commas/newlines/quotes in double quotes, escape by doubling | ✓ |
| Strip problematic chars | Remove newlines, replace commas — simpler but loses text | |
| Use a CSV library | Add csv-stringify dependency for automatic escaping | |

**User's choice:** RFC 4180 standard
**Notes:** None

### Q2: Date format

| Option | Description | Selected |
|--------|-------------|----------|
| ISO 8601 | 2026-04-07T14:30:00Z — unambiguous, sortable | ✓ |
| Human-readable | Apr 7, 2026 2:30 PM — locale-dependent | |
| Unix timestamp | 1743954600 — compact but not human-readable | |

**User's choice:** ISO 8601
**Notes:** None

### Q3: Boolean representation

| Option | Description | Selected |
|--------|-------------|----------|
| true/false | Lowercase boolean strings | ✓ |
| Yes/No | More readable but non-standard | |
| 1/0 | Compact, good for filtering | |

**User's choice:** true/false
**Notes:** None

---

## Column Ordering & Naming

### Q1: Header names

| Option | Description | Selected |
|--------|-------------|----------|
| Use exactly as specified | Match OUT-02 requirement names exactly | ✓ |
| Snake_case headers | code, position, username, etc. | |
| You decide | Claude picks best approach | |

**User's choice:** Use exactly as specified
**Notes:** None

### Q2: Column order

| Option | Description | Selected |
|--------|-------------|----------|
| Match OUT-02 order | Same order as requirement spec | ✓ |
| You decide | Claude arranges for readability | |

**User's choice:** Match OUT-02 order
**Notes:** None

---

## End-to-End Wiring

### Q1: Output timing

| Option | Description | Selected |
|--------|-------------|----------|
| Collect then output | Generate CSV from full PostData array after all fetches | ✓ |
| Stream as fetched | Write each row immediately after fetch | |
| You decide | Claude picks based on code structure | |

**User's choice:** Collect then output
**Notes:** None

### Q2: Empty results handling

| Option | Description | Selected |
|--------|-------------|----------|
| Header only + stderr warning | Output header row, warn on stderr | ✓ |
| No output + error exit | Nothing to stdout, exit code 1 | |
| You decide | Claude picks Unix-conventional approach | |

**User's choice:** Header only + stderr warning
**Notes:** None

---

## Claude's Discretion

- RFC 4180 escaping implementation details
- PostData-to-CSV field mapping approach
- Final stderr summary message format

## Deferred Ideas

None — discussion stayed within phase scope
