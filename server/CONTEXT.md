# CONTEXT — Berliterasi Bookstore API (server)

Technical context for `server/`, written for developers and AI agents: stack, structure, conventions, and known pitfalls.

> **Maintenance rule:** treat this file as part of the codebase. Whenever a change affects stack, scripts, env vars, folder structure, database schema, conventions, testing setup, module status, or a known pitfall, update this file **in the same change** — not as a follow-up. A stale document is worse than no document.

## Overview

REST API for the **Berliterasi** bookstore. Built with **Bun + ElysiaJS** and a **SQLite** database (native `bun:sqlite`) through **Drizzle ORM**. The frontend lives in `client/` (React 19 + Vite + Tailwind v4) and is out of scope here.

## Stack

| Component | Choice |
|---|---|
| Runtime | Bun (`bun:sqlite`, `Bun.password`, `Bun.env`) |
| Framework | ElysiaJS |
| Database | SQLite (file based) — **no longer Postgres** |
| ORM | Drizzle ORM `1.0.0-rc.4` (`drizzle-orm/bun-sqlite`) |
| Validation | Zod (`src/config/env.ts`) + Elysia TypeBox (`t` in `*.schema.ts`) |
| Logging | `@bogeychan/elysia-logger` (pino) |
| API docs | `@elysia/openapi` → served at `/openapi` |
| Lint/format | Biome |

## Commands

```bash
bun run dev          # watch mode
bun run start        # run once
bun test             # tests (uses a separate data/test.db)
bun run db:generate  # generate migration from schema.ts
bun run db:migrate   # apply migrations to DATABASE_PATH
bun run db:push      # push schema directly (no migration files)
bun run db:studio    # Drizzle Studio
bun run db:seed      # seed dummy data (wipes all existing rows first)
bun run biome:check  # lint + format + import sorting (auto-fix)
```

## Environment

Validated in `src/config/env.ts`; the process **exits with code 1** when invalid.

```env
NODE_ENV=development        # development | test | production
LOG_LEVEL=debug
PORT=3000
CORS_ORIGIN=http://localhost:3000
DATABASE_PATH=./data/berliterasi.db
```

Notes:
- `.env` is used for development, `.env.test` for tests (picked up automatically by `bun test`).
- `DATABASE_PATH` is a **file path**, not a connection URL.
- The database parent directory is created automatically by `src/db/connection.ts`.

## Structure

```
src/
  index.ts                    # Elysia bootstrap, middleware and route registration
  config/env.ts               # env schema + validation (Zod)
  constants/status-codes.ts   # HTTP status constants + StatusCode type
  db/
    connection.ts             # bun:sqlite instance + drizzle (WAL, foreign_keys)
    schema.ts                 # table definitions (sqlite-core)
    relations.ts              # Drizzle relations (defineRelations)
    seed.ts                   # dummy data seeder
    test-setup.ts             # test preload: migrates the test DB automatically
  drizzle/migrations/         # SQL migrations produced by drizzle-kit
  middlewares/
    error-handler.ts          # global onError → consistent error envelope
    security-header.ts        # CORS + security headers
  modules/<name>/
    <name>.route.ts           # endpoint definitions + OpenAPI detail
    <name>.controller.ts      # HTTP layer (Context, ApiResponse)
    <name>.service.ts         # business rules, may throw ApiError
    <name>.repository.ts      # Drizzle queries only
    <name>.schema.ts          # TypeBox schemas + Static types
    <name>.test.ts            # integration tests via elysia/eden treaty
  utils/
    api-response.ts           # ApiResponse.ok/created/noContent/...
    api-error.ts              # ApiError + static helpers
    logger.ts                 # pino instance
```

## Request flow

`route.ts` (schema validation) → `controller.ts` (wraps the response) → `service.ts` (logic + `ApiError`) → `repository.ts` (Drizzle) → SQLite.

## Conventions

- **New module**: create `src/modules/<name>/` following the route → controller → service → repository → schema → test pattern, then register it in `src/index.ts` with `.use(<name>Routes)`.
- **Responses** always go through `ApiResponse`:
  ```ts
  return ApiResponse.ok(set, "Message", data);
  return ApiResponse.created(set, "Message", data);
  return ApiResponse.noContent(set, "Message");
  ```
  Success body: `{ success, message, statusCode, data? }`.
- **Errors** are thrown as `ApiError` and handled by `error-handler.ts`:
  ```ts
  throw new ApiError(404, "Category not found");
  throw ApiError.badRequest("...", errors);
  ```
  Error body: `{ success: false, message, statusCode, timestamp, errors?, stack? }`. The stack is only included when `NODE_ENV=development`.
- **Status codes** always come from `STATUS_CODES`; never hardcode numbers.
- **Naming**: variables and API keys are `camelCase`, DB columns are `snake_case` (mapped explicitly in the schema).
- **Formatting**: tabs, double quotes (Biome). Run `biome:check` before committing.
- **Imports**: use `import type` for types; Biome sorts imports automatically.

## Database

- File location: `./data/berliterasi.db` (gitignored, including `-wal`/`-shm`).
- `connection.ts` enables `PRAGMA journal_mode = WAL` and `PRAGMA foreign_keys = ON` (SQLite does not enforce foreign keys by default).
- **All IDs are UUID v7 stored as `text`**, generated in the application (`$defaultFn(() => uuidv7())`), not autoincrement.
- **Money/decimals use `numeric`** → Drizzle maps it to `string` (e.g. `"177998.88"`), not `number`. Avoid `parseFloat` unless there is a real reason; keep the precision.
- **Timestamps use `integer({ mode: "timestamp_ms" })`** → `Date` in TypeScript, epoch ms in the DB. Default is `(unixepoch() * 1000)`.
- **Enums use `text({ enum: [...] })`** (SQLite has no `ENUM` type); values are enforced at the type level, not by a DB constraint.
- **`date` (publish_date) is stored as `text`** (`YYYY-MM-DD`).
- `check()` constraints are carried over from the old schema; make sure test data respects them (e.g. `rating` 1–5, `price > 0`).
- After changing `schema.ts`: run `bun run db:generate` then `bun run db:migrate`. **Never** delete existing migration folders.

### Tables

`users`, `book_categories`, `books`, `bookmarks`, `reviews`, `carts`, `payment_methods`, `voucher_types`, `vouchers`, `transaction_histories`, `transaction_details`.

### Relations

Defined centrally in `src/db/relations.ts` with `defineRelations`, not per-table `relations()`. Relational queries:

```ts
const book = await db.query.books.findFirst({ with: { category: true } });
const user = await db.query.users.findFirst({ with: { carts: true, bookmarks: true } });
```

## Testing

- `bunfig.toml` preloads `src/db/test-setup.ts`, which migrates the database at `DATABASE_PATH` from `.env.test` (`./data/test.db`). `bun test` therefore never touches the dev database and is idempotent.
- Tests are integration tests through `treaty(app)` (`@elysia/eden`), not unit tests with a mocked DB.
- Test data must clean up after itself (`beforeEach`/`afterEach`) because the test database persists between runs.

## Implementation status

| Module | Status |
|---|---|
| `categories` | Complete (full CRUD + full test coverage) |
| `books` | **No route/controller/service/repository yet.** Only `book.test.ts` exists |
| `users`, `carts`, `bookmarks`, `reviews`, `vouchers`, `transactions` | Schema and relations exist, HTTP modules not built |
| Auth | **Not implemented** even though OpenAPI declares `bearerAuth` |

## Known pitfalls

- `tsconfig.json` still uses `"moduleResolution": "node"` (node10), which **has been removed** from modern TypeScript → `bunx tsc --noEmit` fails. Typecheck with an override instead:
  ```bash
  bunx tsc --noEmit --moduleResolution bundler --module esnext
  ```
- The 10 failing `Books Module` tests are caused by the missing route; they are **pre-existing**, not a regression.
- `drizzle.config.ts` uses `process.env.DATABASE_PATH!`, so Biome still reports a `noNonNullAssertion` warning (inherited from the old config).
- Since moving to SQLite, tests that use the dev database collide with seeded data (e.g. the unique `book_categories.name`). Always run tests through `bun test` so `.env.test` applies.
- `data/` must exist before `db:migrate`. The empty `data/.gitkeep` keeps the folder in Git, because `data/*.db` is gitignored and Git does not track empty directories.
