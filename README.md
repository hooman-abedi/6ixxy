# 6ixxy

Monorepo for the 6ixxy vape shop: one backend API powering the Android app, iOS app, and website, so product/price/stock/coupon changes made by the owner show up everywhere instantly.

## Status

Backend feature set is complete and verified end-to-end: auth (including public self-registration with email verification), categories, brands, products, owner-managed users, orders, coupons, reviews, shop settings, real transactional email via Mailgun, and product image uploads via AWS S3.

The website is built, including the owner's admin area in full: homepage, `/shop` with full-stack filtering, login/account/cart, self-registration (`/register`, with a mandatory email-verification step before first login), the product detail page with reviews, checkout + order history/tracking, real category pages, and footer/nav content pages (About, Contact, FAQ, Returns, Privacy Policy, Terms of Service, Age Verification), plus a site-wide 19+ age gate — all in a bright cream-background design inspired by Olipop. The admin area covers products, categories, brands (Category ↔ Brand ↔ Product hierarchy driving a "pick a category, see its brands" drill-down on the homepage), orders, customers, and shop settings (which the live site's footer and Contact page now read in real time). The real category/brand/product catalog — and real product/brand photography — has been imported from the shop's own existing site.

For a plain-English walkthrough of how everything fits together (with real code examples for every pattern used, and a narrative of how the whole project was built), see the [Lesson Notebook](https://claude.ai/code/artifact/ce187f4d-75b8-4e08-8915-fa19c8d8b50d). For a quick reference on what each kind of file in this repo does and how they connect, see [ARCHITECTURE.md](./ARCHITECTURE.md).

The backend has also been hardened for production: the JWT signing secret is now required at startup (the app refuses to boot without one, instead of falling back to an insecure default), login/register/verify-email are rate-limited to 5 requests per minute, CORS is restricted to a configurable origin, product image uploads are validated for file size and type, and standard security headers are applied via Helmet. A Jest-based test suite now covers the highest-risk paths end-to-end: the full register → verify-email → login flow (including the rate limit itself), every owner-only route in the app rejecting both anonymous and wrongly-authenticated requests, and order ownership — 47 tests, all passing.

The backend has also been hardened for production: the JWT signing secret is now required at startup (the app refuses to boot without one, instead of falling back to an insecure default), login/register/verify-email are rate-limited to 5 requests per minute, CORS is restricted to a configurable origin, product image uploads are validated for file size and type, and standard security headers are applied via Helmet. A Jest-based test suite now covers the highest-risk paths end-to-end: the full register → verify-email → login flow (including the rate limit itself), every owner-only route in the app rejecting both anonymous and wrongly-authenticated requests, and order ownership — 47 tests, all passing.

Payments are live end-to-end against Stripe in test/sandbox mode: checkout creates an order and a Stripe PaymentIntent together, the card form on the checkout page is Stripe's own PaymentElement, and a webhook confirms the charge actually succeeded before stock is decremented or a coupon is redeemed — so an abandoned checkout never ties up real inventory. The payments module is built against a provider interface rather than calling Stripe directly, so a different processor can be swapped in later — Stripe's own terms don't permit vape/e-cigarette businesses on a live account, so a dedicated high-risk-friendly processor will be needed before this goes live, though test mode has no such restriction.

See `apps/api` for the backend and `apps/web` for the website. The mobile app (`apps/mobile`) hasn't been scaffolded yet.

## Structure

- `apps/api` — NestJS backend (REST API used by both the website and the mobile app)
- `apps/web` — Next.js website (homepage, shop, cart, login/register/account, product, checkout/order pages, real category/brand pages, content pages, and a complete owner admin area for products/categories/brands/orders/customers/settings — all built, in a light/cream design)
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

The controller just maps HTTP routes to service calls — all the actual logic lives in `categories.service.ts`, which talks to the database through Prisma. `@UseGuards` + `@Roles` lock a route to owner-only; routes without them are public. DTOs (`dto/*.dto.ts`) validate the shape of incoming request bodies before a controller method ever runs. The `brands` module follows this exact same pattern, with one addition: a brand has an explicit many-to-many relation to categories (`categoryIds` on the DTO, `categories: { connect: ... }` / `{ set: ... }` in the service), set directly by the admin rather than derived from products.

For a full breakdown of every module, controller, service, and DTO — see `ARCHITECTURE.md` for what each file type is responsible for, or the Lesson Notebook's Code Reference tab for real code from every module.

## How the website is organized

`apps/web` is a Next.js App Router app. Three pieces everything else builds on:

- **`src/lib/api.ts`** — every API call goes through one `request<T>()` helper that attaches the `Authorization` header when a token is passed and throws a typed `ApiError` (with a `.status`) on a failed response. Each exported function (`getProducts`, `login`, `createOrder`, ...) is a thin wrapper around it.
- **`src/lib/auth.tsx` / `src/lib/cart.tsx`** — a React Context + `Provider` for each, both persisting to `localStorage` (`6ixxy_token`, `6ixxy_cart`). There's no backend cart table — the cart is a pure frontend concept, built the same way the mobile app's will be.
- **Server Components for data, Client Components for interaction** — a page like `src/app/products/[slug]/page.tsx` fetches its data directly on the server (no loading spinner) and only the small pieces that need live interactivity (`AddToCartForm`, `ReviewsSection`) are marked `"use client"`.

See `ARCHITECTURE.md` for what every folder under `src/` is for and how a request actually flows from a click to the database and back.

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
| `AWS_S3_BUCKET` | Name of the S3 bucket product images are stored in |
| `STRIPE_SECRET_KEY` | Stripe's API secret key (test mode) — authorizes the API to create payments |
| `STRIPE_WEBHOOK_SECRET` | Verifies that webhook requests really came from Stripe, not a forged request |

`apps/api/.env` is gitignored and must never be committed — it holds real secrets.

The website reads one variable, `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:3000` if unset).
The website also reads `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (Stripe's publishable key — safe to expose client-side, it's what renders the card form) in `apps/web/.env.local`.

### Database

```bash
cd apps/api
npm run prisma:generate
npm run prisma:migrate      # applies migrations locally
```

Every schema change starts in `apps/api/prisma/schema.prisma`, then `npm run prisma:migrate` generates a dated migration file under `prisma/migrations/` and applies it to the local database — that migration file is what keeps everyone's database (and production, later) in sync with the schema.

### Testing

```bash
cd apps/api
npm run test            # fast unit tests, no database needed
npm run test:e2e        # full suite against a real (test-only) database
```

The e2e suite needs a separate `sixxy_test` database (same local Postgres container, different database — see `apps/api/.env.test`) and its own migrations applied once: `DATABASE_URL="postgresql://sixxy:sixxy@localhost:5433/sixxy_test?schema=public" npx prisma migrate deploy` from `apps/api`.

## API overview

All endpoints live under `apps/api`. Auth uses a JWT bearer token from `POST /auth/login`; OWNER-only routes require the owner account.

- **Auth:** `POST /auth/login`, `GET /auth/me`, `POST /auth/register` (public self-registration, account starts unverified), `POST /auth/verify-email` (verifies the emailed token and logs the customer in)
- **Categories:** `GET /categories`, `GET /categories/:id`, `POST /categories` (OWNER), `PATCH /categories/:id` (OWNER), `DELETE /categories/:id` (OWNER)
- **Brands:** `GET /brands?categoryId=` (optionally scoped to brands tagged into one category), `GET /brands/:idOrSlug`, `POST /brands` (OWNER, body can include `categoryIds`), `PATCH /brands/:id` (OWNER), `DELETE /brands/:id` (OWNER)
- **Products:** `GET /products?categoryId=&search=&brand=&flavor=&iceType=&minPrice=&maxPrice=&inStock=` (comma-separate multiple values for `brand`/`flavor`/`iceType` — `brand` matches by brand name), `GET /products/filters?categoryId=` (distinct brands/flavors/ice types + live price range, used to build the filter UI), `GET /products/:idOrSlug` (matches a product by its database id or its URL slug — the website links by slug), `GET /products/admin/all` (OWNER, every product including hidden ones), `POST /products` (OWNER), `PATCH /products/:id` (OWNER), `DELETE /products/:id` (OWNER)
- **Product images:** `POST /products/:id/images` (OWNER, multipart file upload, stores to S3), `DELETE /products/:id/images/:imageId` (OWNER)
- **Users:** `POST /users` (OWNER, creates a customer account and emails them a temp password), `GET /users` (OWNER), `DELETE /users/:id` (OWNER)
- **Orders:** `POST /orders` (customer, validates/decrements stock, applies chosen coupons), `GET /orders/mine` (customer), `GET /orders` (OWNER, includes customer name/email), `GET /orders/:id`, `PATCH /orders/:id/status` (OWNER — issues the customer's next coupon the first time an order reaches COMPLETED)
- **Coupons:** `GET /coupons/mine` (customer), `GET /coupons` (OWNER)
- **Reviews:** `GET /products/:productId/reviews` (public), `POST /reviews` (customer, one per product), `PATCH /reviews/:id` (own only), `DELETE /reviews/:id` (own only)
- **Shop settings:** `GET /shop-settings` (public — address/phone/email/hours), `PATCH /shop-settings` (OWNER)
- **Payments:** `POST /payments/create-intent` (customer, creates an order + a Stripe PaymentIntent together), `POST /payments/webhook` (Stripe only — verifies the signature, then finalizes the order: decrements stock, redeems coupons, marks it paid)

### Coupon rules

Every completed order auto-issues the customer a new 5%-off coupon as its own row — coupons accumulate rather than merging into a balance. At checkout the customer picks which unredeemed coupons to apply (zero, one, or several — stacked), and each one used is permanently consumed.

## Roadmap

1. ✅ Monorepo scaffold, Prisma schema, Docker Postgres
2. ✅ Auth, categories, products (+search), owner-managed users, orders (+stock, +coupons), coupons, reviews, shop settings
3. ✅ Real transactional email via Mailgun (invite emails)
4. ✅ Product image uploads (AWS S3)
5. ✅ Website (Next.js) — homepage, `/shop`, login/register/account/cart, product detail + reviews, checkout + order history, real category/brand pages, content pages, and a site-wide age gate are all built, in a light/cream design. Owner admin area complete: products, categories, brands (Category ↔ Brand ↔ Product hierarchy), orders, customers, and shop settings.
6. Mobile app (Expo)
7. ✅ Backend automated tests (Jest) — unit test for the JWT secret guard, plus e2e suites covering the full auth flow, role-based access control across every owner-only route, and order ownership — 47 tests, all green
8. ✅ Payments integration (Stripe, test/sandbox mode) — checkout creates an order + Stripe PaymentIntent, Stripe's PaymentElement renders the card form, and a webhook finalizes the order (stock, coupons, paid status) only once payment is confirmed — tested end to end with Stripe's test card
9. Uber Direct delivery integration, with ID verification (19+) at drop-off — planned as the final feature before deployment
10. Deployment (Railway/Render for the API, Vercel for the website, DNS on 6ixxyvape.ca) and app store submissions

## License

Private/proprietary — all rights reserved.