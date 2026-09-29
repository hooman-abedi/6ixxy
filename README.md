# 6ixxy

Monorepo for the 6ixxy vape shop: one backend API powering the Android app, iOS app, and website, so product/price/stock/coupon changes made by the owner show up everywhere instantly.

## Status

Backend feature set is complete and verified end-to-end, including real transactional email (invite emails via Mailgun). Next up: product image uploads (Cloudflare R2), then the website, then the mobile app.

See `apps/api` for the backend. Website (`apps/web`) and mobile app (`apps/mobile`) haven't been scaffolded yet.

For a deeper, plain-English walkthrough of this project (the full story so far, every business rule explained, and every function in the codebase with code + why), see the **6ixxy Project — Lesson Notebook**: https://claude.ai/code/artifact/ce187f4d-75b8-4e08-8915-fa19c8d8b50d

## Structure

- `apps/api` — NestJS backend (REST API used by both the website and the mobile app)
- `apps/web` — Next.js website (not started yet)
- `apps/mobile` — Expo (React Native) app, Android + iOS from one codebase (not started yet)
- `packages/shared` — shared TypeScript types used across api/web/mobile (scaffolded, not populated yet)

## Tech stack

- **Backend:** Node.js + NestJS, PostgreSQL via Prisma ORM
- **Website:** Next.js (React) — planned
- **Mobile:** React Native via Expo (single codebase for Android + iOS) — planned
- **Local database:** PostgreSQL via Docker Compose (host port 5433 — chosen instead of the default 5432 to avoid clashing with any Postgres already running on your Mac)
- **Transactional email:** Mailgun, sending from `mail.6ixxyvape.ca`
- **Auth:** JWT, role-based guards (OWNER vs CUSTOMER)

## How the code is organized

Every feature in `apps/api/src` follows the same three-layer pattern. Understanding it once explains almost every file in the project:

1. **Controller** (`*.controller.ts`) — defines the actual URLs (like `GET /products`) and who's allowed to call them, then hands off to the service. It does no real work itself.
2. **Service** (`*.service.ts`) — the real logic: validation, calculations, and talking to the database via Prisma.
3. **Prisma** — the database layer the service calls into; it turns a JavaScript call like `prisma.product.findMany()` into real SQL, so nobody has to hand-write queries.

A real example, from the categories module:

```typescript
// categories.controller.ts — defines the route and who can call it
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.OWNER)
@Post()
create(@Body() dto: CreateCategoryDto) {
  return this.categoriesService.create(dto);
}

// categories.service.ts — the actual logic
async create(dto: CreateCategoryDto) {
  const slug = slugify(dto.name);
  const existing = await this.prisma.category.findUnique({ where: { slug } });
  if (existing) {
    throw new ConflictException('A category with a similar name already exists');
  }
  return this.prisma.category.create({
    data: { name: dto.name, description: dto.description, slug },
  });
}
```

`@UseGuards(JwtAuthGuard, RolesGuard)` + `@Roles(Role.OWNER)` means this route checks you're logged in AND that you're the owner before your code ever runs. `@Body()` validates the incoming JSON against a DTO (`CreateCategoryDto`) automatically — bad or missing fields get rejected before the service method executes. The service then does the real work: generate a URL-safe slug, make sure it's not already taken, then create the row.

Every module also has DTOs (`dto/*.dto.ts`) that declare exactly what shape of data an endpoint expects, and a `*.module.ts` file that wires its controller and service together.

For the full function-by-function reference — every controller, service, and helper in the project, with real code and a plain explanation of why it exists — see the Code Reference tab in the Lesson Notebook linked above.

## Local development

Requires: Node.js 20+, Docker Desktop.

```bash
npm install
docker compose up -d       # starts local Postgres
npm run dev:api            # starts the API in watch mode on http://localhost:3000
```

### Environment variables

Copy `apps/api/.env.example` to `apps/api/.env` and fill in real values:

```
DATABASE_URL="postgresql://sixxy:sixxy@localhost:5433/sixxy?schema=public"
PORT=3000
JWT_SECRET="change-this-to-a-long-random-string"
OWNER_EMAIL="owner@6ixxy.com"
OWNER_PASSWORD="ChangeMe123!"
MAILGUN_API_KEY="your-mailgun-private-api-key"
MAILGUN_DOMAIN="mail.6ixxyvape.ca"
```

| Variable | What it's for |
| --- | --- |
| `DATABASE_URL` | Connection string for the local PostgreSQL database (Docker) |
| `PORT` | Port the API listens on |
| `JWT_SECRET` | Secret key used to sign and verify login tokens — rotate it if it ever leaks |
| `OWNER_EMAIL` / `OWNER_PASSWORD` | The seeded owner account's login |
| `MAILGUN_API_KEY` | Your private Mailgun key — authorizes the API to send email as you |
| `MAILGUN_DOMAIN` | `mail.6ixxyvape.ca` — the verified sending domain |

`apps/api/.env` is gitignored and must never be committed — it holds real secrets. `apps/api/.env.example` is its public twin (same variable names, placeholder values) so the project is easy to set up elsewhere without ever exposing your actual keys.

### Database

```bash
cd apps/api
npm run prisma:generate
npm run prisma:migrate      # applies migrations locally
```

A **migration** is a small, timestamped, versioned record of a change to the database's structure — the database's own equivalent of a git commit. Every time `schema.prisma` changes, a new migration captures exactly what changed, so the database's history stays in sync with the code's history.

## API overview

All endpoints live under `apps/api`. Auth uses a JWT bearer token from `POST /auth/login`; OWNER-only routes require the owner account.

- **Auth:** `POST /auth/login`, `GET /auth/me`
- **Categories:** `GET /categories`, `GET /categories/:id`, `POST /categories` (OWNER), `PATCH /categories/:id` (OWNER), `DELETE /categories/:id` (OWNER)
- **Products:** `GET /products?categoryId=&search=`, `GET /products/:id`, `POST /products` (OWNER), `PATCH /products/:id` (OWNER), `DELETE /products/:id` (OWNER)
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
4. 🔜 Product image uploads (Cloudflare R2 or S3)
5. Website (Next.js)
6. Mobile app (Expo)
7. Backend automated tests (Jest)
8. Payments integration
9. Deployment (Railway/Render for the API, Vercel for the website, DNS on 6ixxyvape.ca) and app store submissions

## License

Private/proprietary — all rights reserved.
