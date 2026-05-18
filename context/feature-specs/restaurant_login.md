# Feature Spec — Restaurant Login

## Overview

An existing operator authenticates by submitting their email and password.
On success the server returns a signed JWT — identical in shape to the one issued at registration —
so the client can immediately begin making authenticated requests.

No new models are required. This feature extends the existing auth module.

---

## Endpoint

```
POST /api/v1/auth/login
```

No auth required.

---

## Request Body

```json
{
  "email": "owner@restaurant.com",
  "password": "securepassword"
}
```

| Field      | Type   | Rules                        |
|------------|--------|------------------------------|
| `email`    | string | valid email format, required |
| `password` | string | min 1 character, required    |

---

## Zod Schema

Added to `src/modules/auth/auth.schemas.ts`.

```ts
export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});
```

---

## Service Logic — `src/modules/auth/auth.service.ts`

Function: `loginOperator(dto: LoginDto): Promise<LoginResult>`

Steps (in order):

1. Query `Operator` by `email` where `deletedAt` is null.
2. If no operator found, throw `AppError` with code `INVALID_CREDENTIALS` and status 401.
3. Compare submitted password against stored hash: `bcrypt.compare(dto.password, operator.password)`.
4. If comparison fails, throw `AppError` with code `INVALID_CREDENTIALS` and status 401.
5. Sign JWT: payload `{ operatorId, restaurantId, capabilities }`, expiry from `env.JWT_EXPIRES_IN`.
6. Return `{ token, operator: { id, email, restaurantId, capabilities } }`.

Both the "not found" and "wrong password" branches throw the same error code and message.
Never reveal which condition failed.

---

## Controller — `src/modules/auth/auth.controller.ts`

```
loginOperator(req, res, next)
  → calls authService.loginOperator(req.body)
  → on success: sendSuccess(res, data, 200)
  → on error: next(err)
```

No logic beyond delegation and response.

---

## Routes — `src/modules/auth/auth.routes.ts`

```
POST /login
  middleware: validate(loginSchema)
  handler:    authController.loginOperator
```

Already mounted at `/api/v1/auth` via `src/app.ts` — no change to app.ts needed.

---

## Responses

### 200 — OK

```json
{
  "success": true,
  "data": {
    "token": "<jwt>",
    "operator": {
      "id": "<operatorId>",
      "email": "owner@restaurant.com",
      "restaurantId": "<restaurantId>",
      "capabilities": ["MANAGE_MENU", "MANAGE_ORDERS", "MANAGE_QUEUE", "MANAGE_OPERATORS", "VIEW_ANALYTICS"]
    }
  }
}
```

### 401 — Invalid credentials (wrong email or wrong password)

```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password."
  }
}
```

### 422 — Validation failure

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "<zod message>"
  }
}
```

---

## Files to Modify

```
src/modules/auth/auth.schemas.ts    — add loginSchema
src/modules/auth/auth.types.ts      — add LoginDto, LoginResult
src/modules/auth/auth.service.ts    — add loginOperator function
src/modules/auth/auth.controller.ts — add loginOperator handler
src/modules/auth/auth.routes.ts     — add POST /login route
```

No new files. No changes to models, app.ts, or middleware.

---

## Hard Rules Checklist

- [ ] Same error code and message for wrong email and wrong password — never distinguish
- [ ] No business logic in the controller
- [ ] Zod schema validates the request body before the controller runs
- [ ] Response always uses `sendSuccess` helper
- [ ] Password is never returned in any response
- [ ] `restaurantId` comes from the stored operator document — never from the request body
- [ ] No `any` in TypeScript
