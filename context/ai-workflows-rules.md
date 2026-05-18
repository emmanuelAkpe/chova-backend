# CHOVA Backend — AI Workflow Rules

## How to Work

Build incrementally against the active feature spec. Do not infer or invent behavior — if something isn't defined, add the question to `progress-tracker.md` before proceeding.

## Scoping

- One feature unit at a time.
- Small, verifiable increments — if a change can't be verified quickly, the scope is too broad.
- Do not combine unrelated API routes, business domains, or realtime boundaries in one step.

## Before Moving On

1. The current unit works end to end within its defined scope.
2. No rule defined in `architecture.md` was violated.
3. `progress-tracker.md` reflects the completed work.
4. `npm run build` passes.

## Keeping Docs in Sync

Update the relevant context file whenever implementation changes introduce new architecture decisions, patterns, or conventions.
