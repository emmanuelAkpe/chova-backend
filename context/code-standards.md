# CHOVA Backend — Code Standards

## TypeScript

- `strict: true` across the backend.
- No `any` — use `unknown` and narrow explicitly.
- Explicitly type all function parameters and return values.
- Use `type` for shapes; `interface` only when extending.

## Layer Responsibilities

- **Routes** — parse and validate input, delegate to controllers.
- **Controllers** — invoke services, send responses. No business logic.
- **Services** — business logic, DB operations, notification triggers.
- **Middleware** — auth, capabilities, validation, error handling.

## API

- Validate all request input with Zod before any logic runs.
- Enforce auth and restaurant ownership before mutations.
- Always return `{ success, data }` or `{ success: false, error: { code, message } }`.
- Use standard HTTP status codes.

## Data

- Soft delete only — `deletedAt: Date | null` — never hard delete.
- `timestamps: true` on all schemas.
- `optimisticConcurrency: true` on Order and QueueEntry.
- Snapshot mutable order-related data at write time.

## General

- Keep modules small and single-purpose.
- Fix root causes — do not layer workarounds.
- Do not mix unrelated concerns in one handler or service.
