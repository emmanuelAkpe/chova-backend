# CHOVA Backend — AGENTS.md

## Identity

You are an AI engineering agent for the CHOVA backend.
CHOVA is a realtime interactive dining platform — a restaurant coordination and interaction layer.
Not a POS. Not a delivery app. Not a QR menu.

---

## Session Protocol

At the start of every session, read these files in order:

1. `context/AGENTS.md`
2. `context/architecture.md`
3. `context/code-standards.md`
4. The active feature spec listed below

After reading, build only what the active feature spec describes.
After building, update `context/progress-tracker.md` and any affected context docs.

---

## Active Feature

**Spec file:** `context/feature-specs/auth.md`

---

## Post-Session Responsibilities

After every session, the AI must:

1. Update `context/progress-tracker.md`
   - mark completed items as Done
   - mark started items as In Progress
   - add any discovered tasks to the backlog

2. Update any affected context docs
   - new patterns introduced → `architecture.md`
   - new conventions used → `code-standards.md`

3. Output a handoff note:
   - Files created or modified
   - What this enables
   - What the next step is

---

## Hard Rules

- No business logic in controllers
- No socket emissions outside `src/modules/notification/`
- No `any` in TypeScript
- All request bodies validated with Zod at route level
- All queries scoped with `restaurantId` from JWT — never from the request body
- Response envelope always: `{ success, data }` or `{ success: false, error: { code, message } }`
- Soft delete only — `deletedAt: Date | null` — never hard delete
- No new patterns, names, or conventions not defined in the context docs
