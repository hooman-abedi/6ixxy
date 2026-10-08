# 6ixxy

Monorepo for the 6ixxy vape shop: one backend API powering the Android app, iOS app, and website, so product/price/stock/coupon changes made by the owner show up everywhere instantly.

## Status

Backend feature set is complete and verified end-to-end: auth, categories, products, owner-managed users, orders, coupons, reviews, shop settings, real transactional email via Mailgun, and product image uploads via AWS S3. Next up: the website.

For a plain-English walkthrough of how everything fits together (with real code examples for every pattern used), see the [Lesson Notebook](https://claude.ai/code/artifact/ce187f4d-75b8-4e08-8915-fa19c8d8b50d).

See `apps/api` for the backend. Website (`apps/web`) and mobile app (`apps/mobile`) haven't been scaffolded yet.

## Structure

- `apps/api` — NestJS backend (REST API used by both the website and the mobile app)
- `apps/web` — Next.js website (not started yet)
- `apps/mobile` — Expo (React Native) app, Android + iOS from one codebase (not started yet)
- `packages/shared` — shared TypeScript types used across api/web/mobile (scaffolded, not populated yet)

## Tech stack

- **Backend:** Node.js + NestJS, PostgreSQL via Prisma ORM
- **Website:** Next.js (React) — planned
- **Mobile:** React Native via Expo (single codebase for Android + iOS) — planned
- **Local database:** PostgreSQL via Docker Compose (host port 5433)
- **Product images:** AWS S3, uploaded via `@nestjs/platform-express`'s `FileInterceptor` + `@aws-sdk/client-s3`
- **Transactional email:** Mailgun, sending from `mail.6ixxyvape.ca`
- **Auth:** JWT, role-based guards (OWNER vs CUSTOMER)

## How the code is organized

Every feature module under `apps/api/src` follows the same Controller → Service → Prisma pattern. For example, `categories.controller.ts`:

```typescript
@Get()
findAll() {
  return this.categoriesService.findAll();
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.OWNER)
@Post()
create(@Body() dto: CreateCategoryDto) {
  return this.categoriesService.create(dto);
}
```

The controller just maps HTTP routes to service calls — all the actual logic lives in `categories.service.ts`, which talks to the database through Prisma. `@UseGuards` + `@Roles` lock a route to owner-only; routes without them are public. DTOs (`dto/*.dto.ts`) validate the shape of incoming request bodies before a controller method ever runs.

The Lesson Notebook's [Code Reference tab](https://claude.ai/code/artifact/ce187f4d-75b8-4e08-8915-fa19c8d8b50d) goes module-by-module through every function in the codebase with real code and an explanation of why it exists.

## Local development

Requires: Node.js 20+, Docker Desktop.

```bash
npm install
docker compose up -d       # starts local Postgres
npm run dev:api            # starts the API in watch mode on http://localhost:3000
```

### Environment variables

Copy `apps/api/.env.example` to `apps/api/.env` and fill in real values:

| Variable | What it's for |
| --- | --- |
| `DATABASE_URL` | Connection string for the local PostgreSQL database (Docker) |
| `PORT` | Port the API listens on (3000) |
| `JWT_SECRET` | Secret key used to sign and verify login tokens |
| `OWNER_EMAIL` / `OWNER_PASSWORD` | The seeded owner account's login |
| `MAILGUN_API_KEY` | Your private Mailgun key — authorizes the API to send email as you |
| `MAILGUN_DOMAIN` | `mail.6ixxyvape.ca` — the verified sending domain |
| `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` | IAM credentials scoped to just the product-images bucket — authorize the API to upload and delete images |
| `AWS_REGION` | `us-east-2` — the AWS region the S3 bucket lives in |
| `AWS_S3_BUCKET` | Name of the S3 bucket product images are stored in |

`apps/api/.env` is gitignored and must never be committed — it holds real secrets.

### Database

```bash
cd apps/api
npm run prisma:generate
npm run prisma:migrate      # applies migrations locally
```

Every schema change starts in `apps/api/prisma/schema.prisma`, then `npm run prisma:migrate` generates a dated migration file under `prisma/migrations/` and applies it to the local database — that migration file is what keeps everyone's database (and production, later) in sync with the schema.

## API overview

All endpoints live under `apps/api`. Auth uses a JWT bearer token from `POST /auth/login`; OWNER-only routes require the owner account.

- **Auth:** `POST /auth/login`, `GET /auth/me`
- **Categories:** `GET /categories`, `GET /categories/:id`, `POST /categories` (OWNER), `PATCH /categories/:id` (OWNER), `DELETE /categories/:id` (OWNER)
- **Products:** `GET /products?categoryId=&search=&brand=&flavor=&iceType=&minPrice=&maxPrice=&inStock=` (comma-separate multiple values for `brand`/`flavor`/`iceType`), `GET /products/filters?categoryId=` (distinct brands/flavors/ice types + live price range, used to build the filter UI), `GET /products/:id`, `POST /products` (OWNER), `PATCH /products/:id` (OWNER), `DELETE /products/:id` (OWNER)
- **Product images:** `POST /products/:id/images` (OWNER, multipart file upload, stores to S3), `DELETE /products/:id/images/:imageId` (OWNER)
- **Users:** `POST /users` (OWNER, creates a customer account and emails them a temp password), `GET /users` (OWNER), `DELETE /users/:id` (OWNER)
- **Orders:** `POST /orders` (customer, validates/decrements stock, applies chosen coupons), `GET /orders/mine` (customer), `GET /orders` (OWNER), `GET /orders/:id`, `PATCH /orders/:id/status` (OWNER — issues the customer's next coupon the first time an order reaches COMPLETED)
- **Coupons:** `GET /coupons/mine` (customer), `GET /coupons` (OWNER)
- **Reviews:** `GET /products/:productId/reviews` (public), `POST /reviews` (customer, one per product), `PATCH /reviews/:id` (own only), `DELETE /reviews/:id` (own only)
- **Shop settings:** `GET /shop-settings` (public — address/phone/email/hours), `PATCH /shop-settings` (OWNER)

### Coupon rules

Every completed order auto-issues the customer a new 5%-off coupon as its own row — coupons accumulate rather than merging into a balance. At checkout the customer picks which unredeemed coupons to apply (zero, one, or several — stacked), and each one used is permanently consumed.

## Roadmap

1. ✅ Monorepo scaffold, Prisma schema, Docker Postgres
2. ✅ Auth, categories, products (+search), owner-managed users, orders (+stock, +coupons), coupons, reviews, shop settings
3. ✅ Real transactional email via Mailgun (invite emails)
4. ✅ Product image uploads (AWS S3)
5. 🔄 Website (Next.js) — homepage + /shop page with full-stack product filtering (brand/flavor/ice type/price/stock) built. Still to do: product detail page, cart, checkout, account/auth pages
6. Mobile app (Expo)
7. Backend automated tests (Jest)
8. Payments integration
9. Deployment (Railway/Render for the API, Vercel for the website, DNS on 6ixxyvape.ca) and app store submissions

## License

Private/proprietary — all rights reserved.