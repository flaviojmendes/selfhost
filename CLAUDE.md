<!-- GSD:project-start source:PROJECT.md -->
## Project

**Instagram Post Stats Fetcher**

A Node.js CLI tool that takes a file of Instagram post URLs or shortcodes, authenticates via `instagram-private-api`, fetches detailed stats for each post, and outputs structured CSV to stdout. Designed for bulk lookups of hundreds of posts with safe rate limiting.

**Core Value:** Reliably fetch structured post data from Instagram at scale without getting rate-limited or banned.

### Constraints

- **Package**: Must use `instagram-private-api` — user's chosen library
- **Auth**: Prompt for credentials each run (no stored secrets)
- **Rate limiting**: Conservative/safe approach — prioritize account safety over speed
- **Runtime**: Node.js (npm ecosystem)
<!-- GSD:project-end -->

<!-- GSD:stack-start source:STACK.md -->
## Technology Stack

Technology stack not yet documented. Will populate after codebase mapping or first phase.
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd:quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd:debug` for investigation and bug fixing
- `/gsd:execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd:profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
