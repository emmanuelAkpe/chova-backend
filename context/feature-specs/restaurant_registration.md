# Feature Spec — Restaurant Registration

## Overview

A new operator registers their restaurant by providing an email, password, and restaurant name.
This is the entry point to the platform. A single request atomically creates a `Restaurant` document
and an `Operator` document with owner-level capabilities, then returns a signed JWT so the
operator is immediately authenticated.

---

## Endpoint

```
POST /api/v1/auth/register
```

No auth required.

---

## Request Body

```json
{
  "email": "owner@restaurant.com",
  "password": "securepassword",
  "restaurantName": "The Copper Pot"
}
```

| Field            | Type   | Rules                        |
|------------------|--------|------------------------------|
| `email`          | string | valid email format, required |
| `password`       | string | min 8 characters, required   |
| `restaurantName` | string | min 2 chars, trimmed, required |

---

## Zod Schema

Defined in `src/modules/auth/auth.schemas.ts`.

```ts
export const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8),
    restaurantName: z.string().min(2).trim(),
  }),
});
```

---

## Data Models

### Restaurant — `src/modules/restaurant/restaurant.model.ts`

| Field       | Type          | Notes                    |
|-------------|---------------|--------------------------|
| `name`      | String        | required, trimmed        |
| `deletedAt` | Date \| null  | soft delete, default null |
| `createdAt` | Date          | auto via timestamps      |
| `updatedAt` | Date          | auto via timestamps      |

Schema options: `{ timestamps: true }`.

### Operator — `src/modules/operator/operator.model.ts`

| Field          | Type          | Notes                                    |
|----------------|---------------|------------------------------------------|
| `email`        | String        | required, unique, lowercased             |
| `password`     | String        | required, hashed with bcrypt             |
| `restaurantId` | ObjectId      | ref `Restaurant`, required               |
| `capabilities` | String[]      | subset of `Capability` values            |
| `deletedAt`    | Date \| null  | soft delete, default null                |
| `createdAt`    | Date          | auto via timestamps                      |
| `updatedAt`    | Date          | auto via timestamps                      |

Schema options: `{ timestamps: true }`.

---

## Service Logic — `src/modules/auth/auth.service.ts`

Function: `registerOperator(dto: RegisterDto): Promise<RegisterResult>`

Steps (in order):

1. Query `Operator` by `email`. If a document exists (and `deletedAt` is null), throw `AppError` with code `EMAIL_TAKEN` and status 409.
2. Hash password: `bcrypt.hash(password, 12)`.
3. Create `Restaurant` document: `{ name: restaurantName }`.
4. Create `Operator` document: `{ email, password: hashedPassword, restaurantId: restaurant._id, capabilities: OWNER_CAPABILITIES }`.
5. Sign JWT: payload `{ operatorId, restaurantId, capabilities }`, expiry from `env.JWT_EXPIRES_IN`.
6. Return `{ token, operator: { id, email, restaurantId, capabilities } }`.

No business logic outside this service. The controller only calls this function and sends the response.

---

## Capabilities

Define owner default capabilities in `src/types/capabilities.ts` (extend existing file):

```ts
export const OWNER_CAPABILITIES: Capability[] = [
  CAPABILITIES.MANAGE_MENU,
  CAPABILITIES.MANAGE_OPERATORS,
  CAPABILITIES.VIEW_ORDERS,
  CAPABILITIES.MANAGE_TABLES,
];
```

Exact capability constants must match whatever is already defined in `src/types/capabilities.ts`.

---

## Controller — `src/modules/auth/auth.controller.ts`

```
registerOperator(req, res, next)
  → calls authService.registerOperator(req.body)
  → on success: sendSuccess(res, data, 201)
  → on error: next(err)
```

No logic beyond delegation and response.

---

## Routes — `src/modules/auth/auth.routes.ts`

```
POST /register
  middleware: validate(registerSchema)
  handler:    authController.registerOperator
```

Mount at `src/app.ts` under `/api/v1/auth`.

---

## Responses

### 201 — Created

```json
{
  "success": true,
  "data": {
    "token": "<jwt>",
    "operator": {
      "id": "<operatorId>",
      "email": "owner@restaurant.com",
      "restaurantId": "<restaurantId>",
      "capabilities": ["MANAGE_MENU", "MANAGE_OPERATORS", "VIEW_ORDERS", "MANAGE_TABLES"]
    }
  }
}
```

### 409 — Email already registered

```json
{
  "success": false,
  "error": {
    "code": "EMAIL_TAKEN",
    "message": "An account with this email already exists."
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

## Files to Create

```
src/modules/restaurant/restaurant.model.ts
src/modules/operator/operator.model.ts
src/modules/operator/operator.types.ts
src/modules/auth/auth.schemas.ts
src/modules/auth/auth.types.ts
src/modules/auth/auth.service.ts
src/modules/auth/auth.controller.ts
src/modules/auth/auth.routes.ts
```

Update:
```
src/types/capabilities.ts   — add OWNER_CAPABILITIES array
src/app.ts                  — mount /api/v1/auth router
```

---

## Hard Rules Checklist

- [ ] `restaurantId` is never read from the request body — set from created restaurant document
- [ ] No business logic in the controller
- [ ] Zod schema validates the request body before the controller runs
- [ ] Response always uses `sendSuccess` / `sendError` helpers
- [ ] Password is never returned in any response
- [ ] Soft delete pattern applied to both models (`deletedAt: Date | null`)
- [ ] No `any` in TypeScript
