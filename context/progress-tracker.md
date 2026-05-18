# CHOVA Backend — Progress Tracker

## Current Phase

Foundation and API scaffolding

## Current Goal

Build core modules: auth, session, order, queue, and notifications.

## Completed

- `context/feature-specs/project-setup.md` — spec written and fully implemented
  - Root config: `package.json`, `tsconfig.json`, `.env.example`, `.gitignore`
  - `src/config/env.ts` — Zod-validated env, exits on bad config
  - `src/config/db.ts` — Mongoose connection
  - `src/config/socket.ts` — Socket.IO init + `getIO()` guard
  - `src/lib/AppError.ts` — typed error class
  - `src/lib/logger.ts` — timestamp console logger
  - `src/lib/response.ts` — `sendSuccess` / `sendError` helpers
  - `src/types/jwt.ts` — `OperatorPayload` / `CustomerPayload`
  - `src/types/capabilities.ts` — `CAPABILITIES` const + `Capability` type
  - `src/types/express.d.ts` — `req.operator` / `req.customer` augmentation
  - `src/middleware/errorHandler.ts` — global error handler
  - `src/app.ts` — Express app + health route
  - `src/server.ts` — HTTP server bootstrap
  - `npm install` — clean, 0 vulnerabilities
  - `npm run build` — 0 TypeScript errors

- `context/feature-specs/restaurant_registration.md` — spec written and fully implemented
  - `src/modules/restaurant/restaurant.model.ts` — Restaurant model with soft delete
  - `src/modules/operator/operator.types.ts` — IOperator interface
  - `src/modules/operator/operator.model.ts` — Operator model (unique email, capabilities[])
  - `src/modules/auth/auth.schemas.ts` — Zod registerSchema
  - `src/modules/auth/auth.types.ts` — RegisterDto / RegisterResult types
  - `src/modules/auth/auth.service.ts` — registerOperator (email check, bcrypt, JWT sign)
  - `src/modules/auth/auth.controller.ts` — thin controller, delegates to service
  - `src/modules/auth/auth.routes.ts` — POST /register with validate middleware
  - `src/middleware/validate.ts` — Zod request body validation middleware
  - `src/types/capabilities.ts` — added OWNER_CAPABILITIES array (all 5 capabilities)
  - `src/app.ts` — mounted /api/v1/auth router
  - `npm run build` — 0 TypeScript errors

## In Progress

- `context/feature-specs/auth.md` — domain overview stub exists; detailed spec not yet written
- `context/feature-specs/restaurant_login.md` — spec written and fully implemented
  - `src/modules/auth/auth.schemas.ts` — added loginSchema
  - `src/modules/auth/auth.types.ts` — added LoginDto, LoginResult
  - `src/modules/auth/auth.service.ts` — added loginOperator (bcrypt compare, unified 401)
  - `src/modules/auth/auth.controller.ts` — added loginOperator handler
  - `src/modules/auth/auth.routes.ts` — added POST /login route
  - `npm run build` — 0 TypeScript errors

## Next Up

- Auth middleware to verify JWT and attach req.operator
- Session creation and order workflow endpoints

## Next Up

- Complete and implement `context/feature-specs/auth.md`
- Session creation and order workflow endpoints
- Queue lifecycle enforcement and live event emission

## Open Questions

- Should operator capability checks be implemented as route-level decorators or middleware wrappers?
- Which fields are required on the initial session creation payload?
