---
phase: 02-auth-fetch
verified: 2026-04-07T16:00:00Z
status: passed
score: 12/12 must-haves verified
re_verification: false
---

# Phase 02: Auth & Fetch Verification Report

**Phase Goal:** The tool can authenticate to Instagram and retrieve raw post data for each shortcode safely
**Verified:** 2026-04-07
**Status:** PASSED
**Re-verification:** No -- initial verification

## Goal Achievement

### Observable Truths (from ROADMAP Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC-1 | Tool prompts for Instagram username and password at startup before fetching begins | VERIFIED | `promptCredentials()` called at line 345, before `fetchAllPosts()` at line 349. Hidden password input via raw mode (lines 73-97). |
| SC-2 | Tool successfully authenticates via instagram-private-api and proceeds to fetch | VERIFIED | `loginToInstagram()` at line 114 calls `client.account.login()` at line 123, returns authenticated `IgApiClient` passed to `fetchAllPosts()`. |
| SC-3 | Tool applies a delay between each post fetch (visible pause or log message confirms it) | VERIFIED | Random 3000-4999ms delay at line 302 via `sleep()`. Progress message `Fetching N/total...` at line 261 confirms timing. |
| SC-4 | Posts that fail to fetch are skipped and a warning is written to stderr; the run continues | VERIFIED | Catch block at lines 272-297 writes warning to stderr and continues loop iteration. Rate-limit (429) gets special 60s retry handling. |

**Score:** 4/4 success criteria verified

### Plan 01 Must-Have Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| T1 | Running the tool prompts for username, then password (hidden input) | VERIFIED | `promptCredentials()` lines 56-100: readline for username, raw mode for hidden password |
| T2 | Valid credentials result in a logged-in IgApiClient ready for fetching | VERIFIED | `loginToInstagram()` returns authenticated client at line 125 |
| T3 | Wrong credentials on first attempt prompt for re-entry once | VERIFIED | `IgLoginBadPasswordError` handler at line 127 re-prompts when `isRetry=false` |
| T4 | Wrong credentials on second attempt exit with error message and code 1 | VERIFIED | `isRetry=true` branch at line 128 calls `process.exit(1)` |
| T5 | A 2FA challenge prompts the user to enter the SMS/authenticator code | VERIFIED | `IgLoginTwoFactorRequiredError` handler at line 139; `IgCheckpointError` handler at line 156 with `challenge.auto(true)` |

### Plan 02 Must-Have Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| T6 | Tool fetches post data for each shortcode after authentication | VERIFIED | `fetchAllPosts()` called at line 349 after login, iterates all shortcodes |
| T7 | A 3-5 second random delay is applied between each fetch | VERIFIED | Line 302: `Math.floor(Math.random() * 2000) + 3000` = 3000-4999ms |
| T8 | Progress is printed to stderr after each fetch | VERIFIED | Line 261: `Fetching ${position}/${total}...` written to stderr |
| T9 | Posts that fail to fetch are skipped with a warning to stderr | VERIFIED | Lines 292-296: warning message, loop continues |
| T10 | For carousel posts, only the first media item URL is used | VERIFIED | Lines 217-220: `carousel_media?.[0]` |
| T11 | On rate-limit error, tool pauses 60s then retries; if error recurs, stops gracefully | VERIFIED | Lines 274-290: 429 check, 60s sleep, retry, graceful return of partial results |
| T12 | Successfully fetched posts are collected and available for Phase 3 CSV output | VERIFIED | `posts` array at line 349 receives `PostData[]` from `fetchAllPosts()` |

**Score:** 12/12 truths verified

### Required Artifacts

| Artifact | Expected | Exists | Substantive | Wired | Status |
|----------|----------|--------|-------------|-------|--------|
| `index.ts` - `promptCredentials()` | Interactive credential prompt | Yes (L56) | Yes - 44 lines, hidden password via raw mode | Yes - called from main() L345 | VERIFIED |
| `index.ts` - `loginToInstagram()` | Auth with retry/2FA/challenge | Yes (L114) | Yes - 58 lines, handles 3 error types | Yes - called from main() L346 | VERIFIED |
| `index.ts` - `interface PostData` | Typed post result shape | Yes (L174) | Yes - 13 fields matching CSV columns | Yes - used by fetchPost/fetchAllPosts | VERIFIED |
| `index.ts` - `shortcodeToMediaId()` | Base64URL decode | Yes (L190) | Yes - validates chars, BigInt conversion | Yes - called by fetchPost() L207 | VERIFIED |
| `index.ts` - `fetchPost()` | Single post fetch via media.info | Yes (L202) | Yes - 42 lines, handles 3 media types | Yes - called by fetchAllPosts() L264 | VERIFIED |
| `index.ts` - `fetchAllPosts()` | Orchestrator with delay/error handling | Yes (L250) | Yes - 58 lines, progress/delay/retry/skip | Yes - called from main() L349 | VERIFIED |

### Key Link Verification

| From | To | Via | Status | Evidence |
|------|----|-----|--------|----------|
| main() | loginToInstagram() | Called after shortcode extraction | WIRED | L346: `const client = await loginToInstagram(creds.username, creds.password)` |
| loginToInstagram() | IgApiClient.account.login() | instagram-private-api | WIRED | L123: `await client.account.login(username, password)` |
| main() | fetchAllPosts() | Called with logged-in client | WIRED | L349: `const posts = await fetchAllPosts(client, shortcodes)` |
| fetchPost() | client.media.info() | instagram-private-api media endpoint | WIRED | L208: `await client.media.info(mediaId)` |
| shortcodeToMediaId() | fetchPost() | Called to convert shortcode before API call | WIRED | L207: `const mediaId = shortcodeToMediaId(shortcode)` |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| AUTH-01 | 02-01 | Tool prompts for Instagram username and password at startup | SATISFIED | `promptCredentials()` L56 with hidden password |
| AUTH-02 | 02-01 | Tool authenticates with Instagram via instagram-private-api | SATISFIED | `loginToInstagram()` L114, `client.account.login()` L123 |
| FETCH-01 | 02-02 | Tool fetches post data for each shortcode | SATISFIED | `fetchPost()` L202, `fetchAllPosts()` L250, `client.media.info()` L208 |
| FETCH-02 | 02-02 | Tool applies conservative delays between requests | SATISFIED | Random 3-5s delay at L302 between fetches |
| FETCH-03 | 02-02 | Tool skips failed fetches and logs warning to stderr | SATISFIED | Catch block L272-297 with stderr warning, loop continues |

No orphaned requirements found -- all 5 requirement IDs (AUTH-01, AUTH-02, FETCH-01, FETCH-02, FETCH-03) are covered by plans and verified.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| index.ts | 351 | `// TODO (Phase 3): output CSV rows` | Info | Intentional Phase 3 stub. Does not block Phase 2 goal. `posts` array is populated and ready. |

### Behavioral Spot-Checks

Step 7b: SKIPPED -- Tool requires live Instagram authentication. Cannot test without running server/external service. All code structure and wiring verified statically.

### Human Verification Required

### 1. Live Authentication Flow

**Test:** Run `npx ts-node index.ts test-posts.txt` with valid Instagram credentials
**Expected:** Prompts for username (visible) and password (hidden), authenticates successfully, begins fetching
**Why human:** Requires real Instagram account credentials and live API access

### 2. 2FA Flow

**Test:** Run with an account that has 2FA enabled
**Expected:** After username/password, prompts for 2FA code, completes login after entering valid code
**Why human:** Requires 2FA-enabled account and real SMS/authenticator code

### 3. Bad Password Retry

**Test:** Enter wrong password on first attempt, correct password on second attempt
**Expected:** Shows "Wrong username or password" message, re-prompts, succeeds on second attempt
**Why human:** Requires interactive terminal input and real credentials

### 4. Post Fetching with Delays

**Test:** Run with a file containing 3-5 valid post shortcodes
**Expected:** Visible 3-5 second pause between each fetch, progress messages "Fetching 1/N..." shown
**Why human:** Requires authenticated session and observable timing behavior

### Gaps Summary

No gaps found. All 12 must-have truths are verified. All 5 requirements (AUTH-01, AUTH-02, FETCH-01, FETCH-02, FETCH-03) are satisfied. All artifacts exist, are substantive, and are properly wired. The single TODO comment is an intentional Phase 3 placeholder that does not block the Phase 2 goal.

---

_Verified: 2026-04-07_
_Verifier: Claude (gsd-verifier)_
