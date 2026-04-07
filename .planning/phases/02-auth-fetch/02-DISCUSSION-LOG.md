# Phase 2: Auth & Fetch - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-07
**Phase:** 02-auth-fetch
**Areas discussed:** Auth flow, Rate limiting, Fetch strategy, Error handling

---

## Auth Flow

### Credential Prompting

| Option | Description | Selected |
|--------|-------------|----------|
| Interactive prompts | Ask username then password via readline (password hidden) | ✓ |
| Plain prompts | Simple readline prompts, password visible | |
| You decide | Claude's discretion | |

**User's choice:** Interactive prompts
**Notes:** None

### 2FA Handling

| Option | Description | Selected |
|--------|-------------|----------|
| Prompt for code | If 2FA challenge, ask user to enter the code | ✓ |
| Fail with message | Print error explaining 2FA is not supported and exit | |
| You decide | Claude's discretion | |

**User's choice:** Prompt for code
**Notes:** None

### Auth Failure

| Option | Description | Selected |
|--------|-------------|----------|
| Retry once | Let user re-enter credentials once, then exit on second failure | ✓ |
| Exit immediately | Print error and exit code 1 | |
| You decide | Claude's discretion | |

**User's choice:** Retry once
**Notes:** None

---

## Rate Limiting

### Delay Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| 3-5 seconds random | Random delay between 3-5s — looks human-like | ✓ |
| 5-10 seconds random | Longer delays, extra safe | |
| Fixed 5 seconds | Consistent 5s between each request | |
| You decide | Claude's discretion | |

**User's choice:** 3-5 seconds random
**Notes:** None

### Progress Reporting

| Option | Description | Selected |
|--------|-------------|----------|
| Counter to stderr | Print 'Fetching 42/350...' to stderr | ✓ |
| Dots | Print a dot per fetch | |
| Silent | No progress output | |
| You decide | Claude's discretion | |

**User's choice:** Counter to stderr
**Notes:** None

---

## Fetch Strategy

### API Method

| Option | Description | Selected |
|--------|-------------|----------|
| mediaInfo | ig.media.info(mediaId) — requires shortcode to media ID conversion | |
| oembed/shortcode | Use shortcode-based endpoint if available | |
| You decide | Claude's discretion — use whatever method works best | ✓ |

**User's choice:** You decide
**Notes:** None

### Carousel Posts

| Option | Description | Selected |
|--------|-------------|----------|
| First image only | Return URL of the first image/video in the carousel | ✓ |
| All URLs joined | Join all media URLs with a separator | |
| You decide | Claude's discretion | |

**User's choice:** First image only
**Notes:** None

---

## Error Handling

### Fetch Retries

| Option | Description | Selected |
|--------|-------------|----------|
| Retry once | Wait longer, try again once | |
| Retry 3 times | Exponential backoff | |
| No retry | Skip immediately on any failure | ✓ |
| You decide | Claude's discretion | |

**User's choice:** No retry
**Notes:** None

### Rate Limit Error Mid-Run

| Option | Description | Selected |
|--------|-------------|----------|
| Pause and resume | Wait 60s then continue | |
| Stop gracefully | Output what we have so far and exit | |
| You decide | Claude's discretion | ✓ |

**User's choice:** You decide
**Notes:** None

---

## Claude's Discretion

- API method choice for fetching post data
- Shortcode to media ID conversion approach
- Rate limit error handling strategy
- Exact error message formatting

## Deferred Ideas

None — discussion stayed within phase scope
