# Feature Spec: Project Setup

## Domain Overview

This spec bootstraps the CHOVA backend from zero to a running server.
No domain logic. No routes beyond health. No module stubs.
Everything built here is infrastructure that every subsequent feature spec inherits.

**Owns:** root config files, `src/config/`, `src/lib/`, `src/types/`, `src/middleware/errorHandler.ts`, `src/app.ts`, `src/server.ts`

**Does not own:** any module under `src/modules/` — those are created by their respective feature specs.

---

## Deliverables

### Root

**`package.json`**

```json
{
  "name": "chova-backend",
  "version": "1.0.0",
  "main": "dist/server.js",
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "lint": "eslint src --ext .ts"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.4.1",
    "socket.io": "^4.7.5",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.6",
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "@types/jsonwebtoken": "^9.0.6",
    "@types/node": "^20.14.2",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.4.5"
  }
}
```

---

**`tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

---

**`.env.example`**

```
PORT=3001
MONGODB_URI=mongodb://localhost:27017/chova
JWT_SECRET=change_me_before_deploying
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

---

**`.gitignore`**

```
node_modules/
dist/
.env
*.log
```

---

### `src/config/env.ts`

Parse and validate environment variables at boot using Zod.
Export a single typed `env` object consumed everywhere else.
If any required variable is missing or malformed, throw before the server starts — never silently fall back to a default.

```ts
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const schema = z.object({
  PORT: z.string().default("3001"),
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(1),
  JWT_EXPIRES_IN: z.string().default("7d"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;
```

---

### `src/config/db.ts`

Connect Mongoose to MongoDB. Log success. On failure, log and throw — the caller (`server.ts`) decides whether to exit.

```ts
import mongoose from "mongoose";
import { env } from "./env";
import { logger } from "../lib/logger";

export async function connectDB(): Promise<void> {
  await mongoose.connect(env.MONGODB_URI);
  logger.info("Connected to MongoDB");
}
```

---

### `src/config/socket.ts`

Attach Socket.IO to an HTTP server. Export the `io` instance so `notification.service.ts` can import it directly without circular references.

```ts
import { Server as HttpServer } from "http";
import { Server as SocketServer } from "socket.io";

let io: SocketServer;

export function initSocket(server: HttpServer): SocketServer {
  io = new SocketServer(server, {
    cors: { origin: "*" },
  });
  return io;
}

export function getIO(): SocketServer {
  if (!io) throw new Error("Socket.IO not initialised");
  return io;
}
```

> Consumers call `getIO()` — they never import `io` directly. This prevents import-time failures if a module is loaded before `initSocket` runs.

---

### `src/lib/AppError.ts`

Custom error class. Every thrown error in service or middleware code must be an `AppError` so the error handler can produce the standard envelope.

```ts
export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 400
  ) {
    super(message);
    this.name = "AppError";
  }
}
```

**Canonical codes (non-exhaustive; expand as features are added):**

| Code | Status |
|------|--------|
| `UNAUTHORIZED` | 401 |
| `FORBIDDEN` | 403 |
| `NOT_FOUND` | 404 |
| `VALIDATION_ERROR` | 422 |
| `CONFLICT` | 409 |
| `INTERNAL_ERROR` | 500 |

---

### `src/lib/logger.ts`

Thin console logger with ISO timestamps. No external deps.

```ts
function timestamp(): string {
  return new Date().toISOString();
}

export const logger = {
  info: (msg: string, ...args: unknown[]) =>
    console.log(`[${timestamp()}] INFO:`, msg, ...args),
  warn: (msg: string, ...args: unknown[]) =>
    console.warn(`[${timestamp()}] WARN:`, msg, ...args),
  error: (msg: string, ...args: unknown[]) =>
    console.error(`[${timestamp()}] ERROR:`, msg, ...args),
};
```

---

### `src/lib/response.ts`

Two typed response helpers. All controllers use these — never `res.json()` directly.

```ts
import { Response } from "express";

export function sendSuccess<T>(
  res: Response,
  data: T,
  status = 200
): Response {
  return res.status(status).json({ success: true, data });
}

export function sendError(
  res: Response,
  code: string,
  message: string,
  status = 400
): Response {
  return res.status(status).json({ success: false, error: { code, message } });
}
```

---

### `src/types/jwt.ts`

Payload shapes for both token types. These are the exact shapes that auth middleware will decode and attach to `req`.

```ts
export type OperatorPayload = {
  operatorId: string;
  restaurantId: string;
  capabilities: string[];
};

export type CustomerPayload = {
  sessionId: string;
  restaurantId: string;
  tableId: string;
};
```

---

### `src/types/capabilities.ts`

Single source of truth for all operator capability strings. Import this constant everywhere — never hardcode capability strings inline.

```ts
export const CAPABILITIES = {
  MANAGE_MENU: "MANAGE_MENU",
  MANAGE_ORDERS: "MANAGE_ORDERS",
  MANAGE_QUEUE: "MANAGE_QUEUE",
  MANAGE_OPERATORS: "MANAGE_OPERATORS",
  VIEW_ANALYTICS: "VIEW_ANALYTICS",
} as const;

export type Capability = (typeof CAPABILITIES)[keyof typeof CAPABILITIES];
```

---

### `src/types/express.d.ts`

Augment the Express `Request` type so `req.operator` and `req.customer` are typed project-wide without casting.

```ts
import { OperatorPayload, CustomerPayload } from "./jwt";

declare global {
  namespace Express {
    interface Request {
      operator?: OperatorPayload;
      customer?: CustomerPayload;
    }
  }
}
```

---

### `src/middleware/errorHandler.ts`

Global Express error handler. Must be the last middleware registered in `app.ts`.
Catches `AppError` instances and unknown errors. Never leaks stack traces in production.

```ts
import { Request, Response, NextFunction } from "express";
import { AppError } from "../lib/AppError";
import { logger } from "../lib/logger";
import { env } from "../config/env";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: { code: err.code, message: err.message },
    });
    return;
  }

  logger.error("Unhandled error", err);

  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message:
        env.NODE_ENV === "production"
          ? "An unexpected error occurred"
          : String(err),
    },
  });
}
```

---

### `src/app.ts`

Bootstrap the Express app. Register global middleware. Mount the health route. Register the error handler last.

```ts
import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler";
import { sendSuccess } from "./lib/response";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/v1/health", (_req, res) => {
  sendSuccess(res, { status: "ok" });
});

app.use(errorHandler);
```

---

### `src/server.ts`

Create the HTTP server, connect to the database, start listening, and attach Socket.IO.
If `connectDB` throws, log the error and exit — do not leave the process in a broken state.

```ts
import http from "http";
import { app } from "./app";
import { connectDB } from "./config/db";
import { initSocket } from "./config/socket";
import { env } from "./config/env";
import { logger } from "./lib/logger";

const server = http.createServer(app);
initSocket(server);

connectDB()
  .then(() => {
    server.listen(Number(env.PORT), () => {
      logger.info(`Server listening on port ${env.PORT}`);
    });
  })
  .catch((err) => {
    logger.error("Failed to connect to MongoDB", err);
    process.exit(1);
  });
```

---

## Business Rules

- `env.ts` exits the process on invalid config — no silent fallbacks.
- `getIO()` guards against pre-init access — callers must not call it before `initSocket` runs.
- `errorHandler` must be registered last in `app.ts` — Express identifies error handlers by arity (4 args).
- All future Mongoose schemas must include `timestamps: true` — this is a project-wide convention established here.
- The `as const` on `CAPABILITIES` ensures the values are literal types, not `string`, so capability checks are type-safe.

---

## Collections Touched

None. This spec creates no Mongoose models.

---

## Verification

1. `npm install` — installs without errors.
2. Copy `.env.example` to `.env`; fill in a valid `MONGODB_URI`.
3. `npm run build` — TypeScript compiles to `dist/` with zero errors.
4. `npm run dev` — console shows:
   ```
   INFO: Connected to MongoDB
   INFO: Server listening on port 3001
   ```
5. `GET http://localhost:3001/api/v1/health` returns:
   ```json
   { "success": true, "data": { "status": "ok" } }
   ```
6. Delete `MONGODB_URI` from `.env`, run `npm run dev` — process exits immediately with an env validation error before any port is opened.
