# Telegram Mini E-Commerce

Monorepo starter for a Telegram Mini App e-commerce v1.

## Stack
- Web: Next.js (`apps/web`)
- API: Express + Prisma (`apps/api`)
- DB: Postgres (Docker local), Supabase Postgres for staging/production
- Shared contracts: `packages/shared`

## Features in this scaffold
- Telegram initData validation + auto-registration + JWT session endpoint
- Category/product browsing with search and stock status
- Server-synced cart with quantity adjustment and stock validation
- Coupon validation (expiry/min-spend/usage) and discount calculation
- Checkout with delivery address + method and atomic stock decrement
- Order history and admin CRUD for catalog/coupons/order status

## Local DB with Docker
1. Start Postgres: `pnpm db:up`
2. Copy env: `cp .env.docker.example .env && cp .env.docker.example apps/api/.env`
3. Generate Prisma client: `pnpm --filter @mini/api prisma:generate`
4. Run migrations: `pnpm --filter @mini/api prisma:migrate`
5. Start apps: `pnpm dev`
6. Stop DB when done: `pnpm db:down`

## Auth flow
- Client calls `POST /api/auth/telegram` with Telegram `initData`.
- API validates hash, upserts user, and returns JWT session token.
- Subsequent user APIs accept `Authorization: Bearer <token>`.

## Supabase for staging/production
- Keep Prisma schema/migrations the same.
- Set `DATABASE_URL` to Supabase in deployed env.
- Use `pnpm --filter @mini/api prisma migrate deploy` in CI/release.

## Admin
- Admin routes require `x-admin-key` header for now.
- Replace with proper admin login/session in production.
