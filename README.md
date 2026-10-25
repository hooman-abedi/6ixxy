# 6ixxy

Monorepo for the 6ixxy vape shop: one backend API powering the Android app, iOS app, and website, so product/price/stock/coupon changes made by the owner show up everywhere instantly.

## Status

Backend feature set is complete and verified end-to-end: auth, categories, products, owner-managed users, orders, coupons, reviews, shop settings, real transactional email via Mailgun, and product image uploads via AWS S3.

The website is now underway. Design came first (a dark/neon look approved as a mockup before any code depended on it), then the homepage, then a `/shop` page with full-stack product filtering, then the site's shared infrastructure (types, API client, auth/cart, a UI kit), then the product detail page with reviews, and checkout + order history/tracking. The homepage was then redesigned from that original dark/neon look to a bright, cream-background style inspired by Olipop — new color tokens, the Fredoka display font — and that same light theme was carried across every other page (shop, product, cart, checkout, orders, reviews). The owner's admin pages are next.

For a plain-English walkthrough of how everything fits together (with real code examples for every pattern used, and a narrative of how the whole project was built), see the [Lesson Notebook](https://claude.ai/code/artifact/ce187f4d-75b8-4e08-8915-fa19c8d8b50d).

See `apps/api` for the backend and `apps/web` for the website. The mobile app (`apps/mobile`) hasn't been scaffolded yet.

## Structure

- `apps/api` — NestJS backend (REST API used by both the website and the mobile app)
- `apps/web` — Next.js website (homepage, shop, cart, login/account, product, and checkout/order pages built, in a light/cream design; admin pages next)
- `apps/mobile` — Expo (React Native) app, Android + iOS from one codebase (not started yet)
- `packages/shared` — shared TypeScript types used across api/web/mobile

## Tech stack

- **Backend:** Node.js + NestJS, PostgreSQL via Prisma ORM
- **Website:** Next.js 16 (App Router) + Tailwind CSS v4, Turbopack dev server
- **Mobile:** React Native via Expo (single codebase for Android + iOS) — planned
- **Local database:** PostgreSQL via Docker Compose (host port 5433)
- **Product images:** AWS S3, uploaded via `@nestjs/platform-express`'s `FileInterceptor` + `@aws-sdk/client-s3`
- **Transactional email:** Mailgun, sending from `mail.6ixxyvape.ca`
- **Auth:** JWT, role-based guards (OWNER vs CUSTOMER) on the backend; the website stores the same JWT in `localStorage`

## How the backend is organized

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

## How the website is organized

`apps/web` is a Next.js App Router app. Three pieces everything else builds on:

- **`src/lib/api.ts`** — every API call goes through one `request<T>()` helper that attaches the `Authorization` header when a token is passed and throws a typed `ApiError` (with a `.status`) on a failed response. Each exported function (`getProducts`, `login`, `createOrder`, ...) is a thin wrapper around it.
- **`src/lib/auth.tsx` / `src/lib/cart.tsx`** — a React Context + `Provider` for each, both persisting to `localStorage` (`6ixxy_token`, `6ixxy_cart`). There's no backend cart table — the cart is a pure frontend concept, built the same way the mobile app's will be.
- **Server Components for data, Client Components for interaction** — a page like `src/app/products/[slug]/page.tsx` fetches its data directly on the server (no loading spinner) and only the small pieces that need live interactivity (`AddToCartForm`, `ReviewsSection`) are marked `"use client"`.

The Lesson Notebook's [Code Reference tab](https://claude.ai/code/artifact/ce187f4d-75b8-4e08-8915-fa19c8d8b50d) covers both the backend and the website module-by-module, with real code and the reasoning behind each pattern.

## Local development

Requires: Node.js 20+, Docker Desktop.

```bash
npm install
docker compose up -d       # starts local Postgres
npm run dev:api            # starts the API in watch mode on http://localhost:3000
npm run dev:web             # starts the website on http://localhost:3001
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

The website reads one variable, `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:3000` if unset).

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
- **Products:** `GET /products?categoryId=&search=&brand=&flavor=&iceType=&minPrice=&maxPrice=&inStock=` (comma-separate multiple values for `brand`/`flavor`/`iceType`), `GET /products/filters?categoryId=` (distinct brands/flavors/ice types + live price range, used to build the filter UI), `GET /products/:idOrSlug` (matches a product by its database id or its URL slug — the website links by slug), `POST /products` (OWNER), `PATCH /products/:id` (OWNER), `DELETE /products/:id` (OWNER)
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
5. 🔄 Website (Next.js) — homepage, `/shop` (full-stack filtering), login/account/cart pages, shared infrastructure (`packages/shared` types, a full API client, auth/cart context, a UI kit), the product detail page with reviews, and checkout + order history/tracking are built, all in a light/cream design (redesigned from an earlier dark/neon direction). Still to do: owner admin pages
6. Mobile app (Expo)
7. Backend automated tests (Jest)
8. Payments integration
9. Deployment (Railway/Render for the API, Vercel for the website, DNS on 6ixxyvape.ca) and app store submissions

## License

Private/proprietary — all rights reserved.