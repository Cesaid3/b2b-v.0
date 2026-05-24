# Backend

## Runtime

- Next.js App Router API routes.
- Prisma Client.
- SQLite for local development through `DATABASE_URL`.

## Setup

Create `.env` from `.env.example`, then run:

```bash
npm install
npm run db:prepare
npm run dev
```

The local database file is `prisma/dev.db` and is not committed.

## API Surface

- `GET /api/products`
- `POST /api/products`
- `PATCH /api/products/:id`
- `DELETE /api/products/:id`
- `GET /api/categories`
- `POST /api/categories`
- `PATCH /api/categories/:id`
- `DELETE /api/categories/:id`
- `GET /api/brands`
- `POST /api/brands`
- `PATCH /api/brands/:id`
- `DELETE /api/brands/:id`
- `POST /api/leads`
- `GET /api/admin/leads`
- `PATCH /api/admin/leads/:id`
- `DELETE /api/admin/leads/:id`
- `GET /api/health`

Admin write routes require the admin session cookie.

## Validation

Product, category, brand, and lead payloads are validated in
`src/lib/catalog/validation.ts` before they reach the store layer.

## Notes

`prisma db push` currently fails in this Windows environment with an empty
schema-engine error, so `scripts/init-db.mjs` creates the SQLite tables from the
same schema shape. Prisma Client is still used for all app reads and writes.
