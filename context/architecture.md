# CHOVA Backend — Architecture

## Stack

- **Framework** — Node.js + Express
- **Realtime** — Socket.IO
- **Database** — MongoDB + Mongoose
- **Auth** — JWT + bcrypt
- **Validation** — Zod

## Folder Responsibilities

- `src/modules/` — domain modules, each with routes, controllers, services, models, schemas, and types
- `src/middleware/` — auth, capability checks, validation, and error handling
- `src/config/` — environment, DB, and socket bootstrap
- `src/lib/` — shared errors, logger, and utility helpers
- `src/types/` — shared type definitions and capability constants

## Storage Model

- **MongoDB** — restaurant data, operators, menu items, sessions, orders, queue entries
- **Order snapshots** — menu item details are captured at order placement so later menu edits don't affect historical orders

## Auth

- Operators authenticate via `/api/v1/auth/login`; JWT contains `operatorId`, `restaurantId`, and `capabilities[]`
- Guests receive a session JWT on QR session init containing `sessionId`, `restaurantId`, and `tableId`
- Middleware attaches `req.operator` or `req.customer` from the verified token
- Every mutation is scoped by `restaurantId` from the token — never from the request body

## Rules

1. `restaurantId` always comes from the JWT — never from the request body.
2. Controllers contain no business logic.
3. Socket emissions go only through `notification.service.ts`.
4. Zod validation runs before controllers execute.
