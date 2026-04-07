---
phase: 02-auth-fetch
plan: "02"
subsystem: fetch-pipeline
tags: [fetch, rate-limiting, instagram-api, media-info]
dependency_graph:
  requires: [02-01]
  provides: [post-fetching, rate-limiting, shortcode-conversion]
  affects: [03-01]
tech_stack:
  added: []
  patterns: [base64url-decode, retry-with-backoff, graceful-degradation]
key_files:
  created: []
  modified: [index.ts]
decisions:
  - "Used (item as any) casts for incomplete instagram-private-api types (carousel_media, video_versions, reshare_count)"
  - "3-5 second random delay range (3000-4999ms) for conservative rate limiting"
  - "Single retry on 429 rate limit with 60s pause; graceful stop on persistent rate limit"
metrics:
  duration: 97s
  completed: "2026-04-07T15:18:36Z"
---

# Phase 02 Plan 02: Post Fetching Pipeline Summary

Post fetching with shortcode-to-mediaId conversion, per-post API calls via client.media.info, 3-5s random delays, and graceful error/rate-limit handling.

## What Was Built

### PostData Interface
Typed shape for fetched post data with 13 fields matching the Phase 3 CSV output columns: shortcode, position, username, isVerified, mediaType, mediaUrl, caption, likes, comments, reshares, postedAt, permalink, profilePicUrl.

### shortcodeToMediaId()
Converts Instagram Base64URL-encoded shortcodes to numeric media IDs using the standard 64-character alphabet. Validates each character and throws on invalid input.

### fetchPost()
Fetches a single post via `client.media.info(mediaId)`. Handles three media types: photo (image_versions2), video (video_versions), and carousel (first carousel_media item per D-06).

### fetchAllPosts()
Orchestrator that iterates all shortcodes with:
- Progress output to stderr: "Fetching N/total..."
- Random 3-5s delay between fetches (D-04)
- Rate limit (429) handling: 60s pause then single retry; graceful stop on persistent limit (D-09)
- Failed fetches skipped with warning to stderr (D-08)

### main() Integration
Replaced TODO stub with `fetchAllPosts(client, shortcodes)` call. Results stored in `posts` array for Phase 3 CSV output.

## Task Completion

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | PostData interface, shortcodeToMediaId(), and fetchPost() | 8915b1f | index.ts |
| 2 | fetchAllPosts() orchestrator with delay, progress, and error handling | 09ca228 | index.ts |

## Decisions Made

1. **`(item as any)` casts for incomplete types** -- instagram-private-api TypeScript definitions are missing carousel_media, video_versions, and reshare_count fields. Runtime values exist. Casts are localized to fetchPost().
2. **3000-4999ms delay range** -- `Math.floor(Math.random() * 2000) + 3000` gives 3-5s random delay. Conservative per project core value.
3. **Single retry on rate limit** -- One 60s pause and retry on 429; if rate limit persists, stop gracefully and return partial results.

## Requirements Satisfied

- **FETCH-01**: Post data fetched for each shortcode after authentication
- **FETCH-02**: Safe rate limiting with 3-5s random delays between fetches
- **FETCH-03**: Failed fetches skipped with stderr warnings; run continues

## Deviations from Plan

None -- plan executed exactly as written.

## Known Stubs

- `// TODO (Phase 3): output CSV rows for each post in \`posts\`` in main() -- intentional, resolved by Phase 3 Plan 01.
