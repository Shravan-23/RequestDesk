# ReturnDesk

A returns desk for a small online store. Agents raise return/replacement requests against orders, move them through a fixed lifecycle, leave notes, and take finished work off the desk — without losing the record.

**Deployed URL:** _add after Vercel/Render deploy_

## Stack

- **Next.js (App Router) + React + TypeScript** — UI and API route handlers in one app
- **PostgreSQL (Neon)** — durable store
- **Prisma** — schema, migrations, queries
- **Tailwind CSS** — styling
- **Zod** — request validation at the API boundary

## Quick start

### 1. Prerequisites

- Node.js 20+
- A Postgres database (local, Docker, Neon, Supabase, etc.)

### 2. Install

```bash
npm install
```

### 3. Environment

Copy `.env.example` to `.env` and set both URLs:

```bash
cp .env.example .env
```

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | App runtime connection (pooled is fine on Neon) |
| `DIRECT_URL` | Direct connection used by Prisma migrate/seed |

For Neon: use the **pooled** host in `DATABASE_URL` and the **non-pooled** host in `DIRECT_URL`.

### 4. Database + seed

```bash
npx prisma migrate deploy
npm run db:seed
```

The seed loads **36 requests** across every status and reason, with notes on many of them.

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Useful scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Local Next.js server |
| `npm run build` | Generate Prisma client + production build |
| `npm run db:seed` | Re-seed (wipes requests/notes first) |
| `npm run db:setup` | `migrate deploy` + seed |
| `npx prisma studio` | Browse rows in the browser |

## What is implemented

- Raise a return request (reference generated server-side, e.g. `RD-260301-0042`)
- Desk list with **search + status/reason filters + sort + paging**, all in SQL
- Request detail with notes timeline
- Lifecycle transitions with only legal actions offered in the UI
- Soft removal from the desk (`removedAt`) — row stays in Postgres
- Loading / empty / error states; server refusal messages surfaced to the agent
- Responsive down to ~375px

## Business rules (enforced on the server)

1. **Status flow** — only `Open → In Review → Approved → Completed`, or `In Review → Rejected`. Final states do not move.
2. **Approval needs a resolution** — Refund / Replacement / Store Credit. Refund requires amount `> 0`; non-refund resolutions cannot carry a refund amount.
3. **One live request per order + item** — a second live request for the same pair is refused until the first is Rejected or Completed (or removed).
4. **Locked once decided** — customer/item fields cannot change after Approved / Rejected / Completed. Notes still allowed.
5. **Removal** — soft-delete only; only Open or Rejected may leave the desk.

Hiding a button is not enough — every rule is checked in the API (`src/lib/business-rules.ts` + `src/lib/requests.ts`). Hitting the endpoints directly with illegal payloads returns a clear HTTP status and a consistent JSON body:

```json
{
  "error": {
    "code": "INVALID_TRANSITION",
    "message": "Cannot move a request from OPEN to COMPLETED. Allowed next steps: IN_REVIEW."
  }
}
```

## API shape

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/requests` | List (`q`, `status`, `reason`, `sort`, `order`, `page`, `pageSize`) |
| `POST` | `/api/requests` | Create |
| `GET` | `/api/requests/:id` | Detail + notes |
| `PATCH` | `/api/requests/:id` | Edit details (pre-decision only) |
| `DELETE` | `/api/requests/:id` | Soft-remove from desk |
| `POST` | `/api/requests/:id/transition` | Status change (+ resolution when approving) |
| `POST` | `/api/requests/:id/notes` | Append an immutable note |

Successful responses wrap payload as `{ data, meta? }`. Errors always use `{ error: { code, message, details? } }`.

## Design decisions

**Route handlers instead of a separate Express service.** One deployable unit, shared types/validation, less ceremony for a desk of this size. The domain logic still lives outside the handlers so it stays testable and the HTTP layer stays thin.

**Prisma over raw SQL.** Schema + migrations are explicit, types flow into the app, and list filtering/sorting/paging is still real SQL through Prisma’s query builder — not client-side filtering.

**Soft delete via `removedAt`.** Matches the brief: off the desk, not destroyed. List/get queries always filter `removedAt: null`.

**Separate `/transition` endpoint.** Status changes carry different invariants than field edits. Keeping them apart makes the rule checks obvious and avoids a catch-all PATCH that mixes concerns.

**Debounced search (400ms).** Search must not fire on every keystroke; the query string updates after the pause, and the server runs the filter.

**Reference counter table.** Avoids racey “max + 1” under concurrent creates; format is human-readable (`RD-YYMMDD-####`).

## Assumptions

- Agents are trusted operators for this exercise — no auth layer. Would add session auth next.
- Money is INR for display; amounts are stored as `Decimal(10,2)`.
- “Same item” means same `orderId` + `itemSku`.
- Removed requests are invisible to the API entirely (404), not just hidden in the UI.

## Incomplete / next

Everything in the required brief is implemented. If continuing:

- Agent authentication and audit of who transitioned what
- Partial unique index in Postgres for live `(orderId, itemSku)` as a belt-and-braces constraint
- Automated API tests for each business rule
- Activity log distinct from free-text notes

## Time spent

Roughly **6–8 hours** of focused build time (schema, rules, API, UI, seed, docs).

## Deploy notes

1. Create a Neon (or other) Postgres database.
2. Set `DATABASE_URL` and `DIRECT_URL` in the host (Vercel/Render/etc.).
3. Build command: `npm run build` (runs `prisma generate`).
4. After first deploy, run `npx prisma migrate deploy && npm run db:seed` once against that database (local machine with env pointing at prod, or a one-off job).
