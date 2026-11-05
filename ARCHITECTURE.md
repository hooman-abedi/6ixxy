# Architecture guide

A file-by-file reference for 6ixxy: what each kind of file is responsible for, and how a request actually travels from a click in the browser to the database and back. The Lesson Notebook (linked from README.md) tells the *story* of how this got built; this file is the *map* — read it when you're staring at a file and wondering "what is this and what's it allowed to do."

## Backend (`apps/api`) — NestJS

NestJS organizes code into **modules**, one per feature (`categories`, `brands`, `products`, `orders`, ...). Every module follows the same shape, and once you understand one, you understand all of them.

### `main.ts`

The entry point. Boots the NestJS application, turns on global request validation (so every DTO's rules are enforced automatically, project-wide), enables CORS (so the website, running on a different port, is allowed to call the API), and starts listening on `PORT`.

### `app.module.ts`

The root module. Its only job is importing every feature module (`CategoriesModule`, `BrandsModule`, `ProductsModule`, ...) so NestJS knows they all exist. Adding a brand-new feature always means creating that feature's own module, then adding one line here.

### `<feature>/<feature>.module.ts`

Each feature's own small module file. It declares that feature's controller and service and registers them with NestJS's dependency injection system — this is what lets a service "magically" receive a working `PrismaService` or another service in its constructor without manually wiring anything up.

### `<feature>/<feature>.controller.ts`

The **only** place that knows about HTTP. It defines the actual URLs (`@Get()`, `@Post()`, `@Patch(':id')`, `@Delete(':id')`) and, via `@UseGuards(...)` and `@Roles(...)`, who's allowed to call them. A controller method's job is narrow: pull data out of the request (`@Body()`, `@Param()`, `@Query()`), hand it to the matching service method, and return whatever the service gives back. It never talks to the database directly and never contains business logic — if you're looking for "what actually happens when a product is created," the controller isn't it; the service is.

### `<feature>/<feature>.service.ts`

Where the real logic lives: validation beyond "is this field the right type" (uniqueness checks, stock checks, permission checks that depend on data), calculations (order totals, coupon discounts), and every call into the database via Prisma. Services can call other services too — `OrdersService` calls `CouponsService` when validating a coupon code, for instance.

### `<feature>/dto/*.dto.ts`

DTO = Data Transfer Object. A plain class with `class-validator` decorators describing exactly what shape of data an endpoint expects:

```typescript
export class CreateBrandDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categoryIds?: string[];
}
```

NestJS's global validation pipe (turned on in `main.ts`) checks every incoming request body against the DTO class for that route **before the controller method's code ever runs**. Send a request missing `name`, or with `categoryIds` as a string instead of an array, and it's rejected automatically with a 400 error — the controller and service never see a malformed request. `update-<feature>.dto.ts` files are almost always just `extends PartialType(Create<Feature>Dto)` — the same rules, but every field becomes optional, since a PATCH only sends the fields being changed.

### Guards and decorators (`auth/guards/`, `auth/decorators/`)

- **`jwt-auth.guard.ts`** — runs before a route handler and checks the request has a valid JWT (a signed login token) in its `Authorization` header. No token, or an invalid/expired one → the request is rejected before it reaches the controller.
- **`roles.guard.ts`** — runs after `JwtAuthGuard` and checks the logged-in user's role (`OWNER` or `CUSTOMER`) against whatever `@Roles(...)` lists on that route. A route with no `@Roles()` and no `@UseGuards(RolesGuard)` is open to anyone logged in (or, with no guards at all, to anyone — logged in or not).
- **`roles.decorator.ts`** — defines the `@Roles(Role.OWNER)` decorator, which just attaches metadata to a route that `RolesGuard` reads.
- **`current-user.decorator.ts`** — defines `@CurrentUser()`, a shortcut that pulls the already-authenticated user object off the request (put there by the JWT guard) so a controller can write `@CurrentUser() user: User` instead of digging through `req.user` by hand.

### `prisma/`

- **`schema.prisma`** — the single source of truth for the database's structure: every model (table), field, and relation. `Brand`, `Category`, `Product` and how they relate to each other all live here.
- **`prisma.service.ts`** / **`prisma.module.ts`** — a thin wrapper that makes the generated Prisma Client injectable into any service via `private prisma: PrismaService`, the same way any other NestJS dependency is injected.
- **`migrations/`** — every schema change becomes a timestamped folder here with the exact SQL that was run, generated by `npx prisma migrate dev --name ...`. This is what keeps your local database, and eventually production, in sync with `schema.prisma` over time — and what lets you (or anyone) rebuild the database from scratch and get the identical structure.

A service never writes raw SQL — it calls methods like `this.prisma.brand.findMany({ where: { categories: { some: { id: categoryId } } } })`, and Prisma translates that into the actual SQL query.

### Modules at a glance

| Module | Handles | Owner-only |
| --- | --- | --- |
| `auth` | Login, JWT tokens | — |
| `categories` | Product categories | Writes only |
| `brands` | Brand catalog, explicit category links | Writes only |
| `products` | Product catalog, search, filtering | Writes only |
| `users` | Owner-created customer accounts, invite emails, delete | Yes |
| `coupons` | 5%-off coupons, stacking | Full list only |
| `orders` | Checkout, stock control, coupon redemption, status | Status updates + full list only |
| `reviews` | Product reviews | Own review only |
| `shop-settings` | Address/phone/hours shown to customers | Writes only |
| `email` | Sends transactional email via Mailgun | Internal helper, no routes |
| `uploads` | Uploads/deletes product images on AWS S3 | Internal helper, no routes |
| `prisma` | Shared database connection used by every module | Internal helper, no routes |

### A full example: creating a brand

Tracing one real request end to end, from the admin screen all the way to the database:

1. Admin fills in the "Add a brand" form on `/admin/brands` and checks a couple of category boxes, then submits.
2. The page calls `createBrand(token, { name, description, categoryIds })` from `src/lib/api.ts`.
3. That function does `fetch` with a `POST` to `/brands`, with the JWT in the `Authorization` header and the form data as the JSON body.
4. The request hits `BrandsController`. `@UseGuards(JwtAuthGuard, RolesGuard)` + `@Roles(Role.OWNER)` check the token is valid and the user is the owner — before anything else runs.
5. NestJS's global validation pipe checks the body against `CreateBrandDto` — rejects it right here if `name` is missing or `categoryIds` isn't an array of strings.
6. The controller's `create()` method calls `this.brandsService.create(dto)`.
7. `BrandsService.create()` slugifies the name, checks no brand with that slug already exists, then calls `this.prisma.brand.create({ data: { name, description, slug, categories: { connect: [...] } } })`.
8. Prisma turns that into real SQL (an `INSERT` into `brands`, plus rows in the hidden `_BrandToCategory` join table) and runs it against Postgres.
9. The created brand (with its categories included) flows back up: Prisma → service → controller → JSON response → `api.ts`'s `request<T>()` resolves the promise → the admin page's React state updates → the new brand appears in the list, no page reload.

## Frontend (`apps/web`) — Next.js App Router

### `src/app/`

Next.js's App Router turns folders into URLs. `src/app/shop/page.tsx` is the page rendered at `/shop`; `src/app/brands/[slug]/page.tsx` is the page rendered at `/brands/elf-bar`, `/brands/lost-mary`, etc., with `slug` available as a `params` prop. A `layout.tsx` file wraps every page inside its folder — the root `src/app/layout.tsx` renders `<Header>` and `<Footer>` around literally every page on the site, and `src/app/admin/layout.tsx` wraps every `/admin/*` page with the sidebar nav and an owner-only access check, so that gate only has to be written once instead of on every admin page.

**Server Components vs Client Components** — every component in the App Router is a Server Component by default: it renders on the server, can directly `await` a data-fetching function like `getProducts()`, and ships zero JavaScript to the browser for itself (no loading spinner, the HTML arrives with real data already in it). A component only becomes a Client Component — able to use `useState`, `useEffect`, click handlers, or browser-only APIs like `localStorage` — the moment it has `"use client"` as its very first line. `src/app/brands/[slug]/page.tsx` is a Server Component (fetches on the server); `CategoryGrid.tsx` is a Client Component (it needs `useState` to track which category tile is selected and `useEffect` to fetch brands after a click).

### `src/components/`

Organized by who uses them:

- **`ui/`** — generic, reusable building blocks with no business logic: `Button`, `Badge`, `Input`, `EmptyState`. Used everywhere.
- **`shop/`** — the product-browsing pieces: `ProductCard`, `ProductGrid`, `FilterSidebar`, `ActiveFilterChips`. Used on `/shop`, `/brands/[slug]`, and `/categories/[slug]`.
- **`product/`** — the two interactive pieces of the product detail page: `AddToCartForm` (needs `useCart`) and `ReviewsSection` (needs `useAuth`, form state).
- **`admin/`** — `ProductForm`, shared between the "create" and "edit" product pages so the two don't duplicate a large form.
- Top-level files (`Header.tsx`, `Hero.tsx`, `CategoryGrid.tsx`, ...) are homepage/site-wide sections used once each.

### `src/lib/`

- **`api.ts`** — the one and only place that knows how to talk to the backend. Every exported function (`getBrands`, `createOrder`, `updateOrderStatus`, ...) is a thin, typed wrapper around a single shared `request<T>()` helper, which attaches the `Authorization` header when a token is passed and throws a typed `ApiError` (carrying the HTTP status) when the response isn't OK. No component ever calls `fetch` directly against the API — they all go through here, which is what makes it possible to change how requests are made (headers, error handling, base URL) in exactly one place.
- **`auth.tsx`** — an `AuthProvider` React Context wrapping the whole app (mounted in the root layout) exposing `useAuth()` — the current user, their JWT, and `login`/`logout` functions — to any component, without passing props down through every layer. Persists the token to `localStorage` under `6ixxy_token` so a page refresh doesn't log you out.
- **`cart.tsx`** — same pattern as `auth.tsx`, for the shopping cart (`useCart()`), persisted under `6ixxy_cart`. There's no cart table in the database at all — the cart is a pure frontend concept that only becomes real `OrderItem` rows once checkout actually calls `POST /orders`.

### `packages/shared`

One file, `src/index.ts`, of plain TypeScript interfaces — `Product`, `Category`, `Brand`, `Order`, and so on — imported by `apps/web`'s `api.ts` to type every API response. This is what keeps the frontend's idea of "what a Product looks like" from drifting out of sync with what the backend actually returns; when `schema.prisma` changes (like `Product.brand` becoming a `Brand` relation instead of a string), this file has to be updated by hand to match — Prisma doesn't generate it automatically, specifically so it stays usable by a future mobile app that won't have Prisma at all.

### A full example: a customer browsing by brand

1. Customer loads the homepage. `CategoryGrid.tsx` (a Client Component) runs `useEffect` on mount, calling `getCategories()` from `api.ts`, which hits the public `GET /categories` — no token needed, no guard on that route. Categories render as tiles.
2. Customer clicks the "Disposables" tile. `CategoryGrid`'s `handleSelect` fires, calling `getBrands(categoryId)` → `GET /brands?categoryId=...` → `BrandsController.findAll()` → `BrandsService.findAll()`, which queries Prisma for brands whose `categories` relation includes that category id. A "Shop Disposables by brand" row renders below the category grid with the matching brand tiles.
3. Customer clicks the "Elf Bar" tile — this is a plain Next.js `<Link href="/brands/elf-bar">`, not an API call; it's just client-side navigation.
4. The browser requests `/brands/elf-bar`. Because `src/app/brands/[slug]/page.tsx` is a Server Component, this runs on the server: it calls `getBrand("elf-bar")` (→ `GET /brands/elf-bar`) and then `getProducts({ brand: ["Elf Bar"] })` (→ `GET /products?brand=Elf+Bar`, filtered on the backend by `Prisma`'s relation lookup on brand name) directly, before any HTML is sent.
5. The finished page — brand name, product count, and a full `ProductGrid` of real products — arrives in the customer's browser already rendered. No loading spinner, no second round-trip.

## Quick glossary

| Term | Meaning here |
| --- | --- |
| Module | A NestJS feature folder (controller + service + DTOs, wired together by a `.module.ts`) |
| Controller | Defines URLs and who can call them; delegates to a service |
| Service | Where the actual logic and database calls live |
| DTO | A class that defines and auto-validates the shape of a request body |
| Guard | Code that runs before a route handler to check permissions |
| Prisma | The ORM — turns JavaScript calls like `prisma.brand.findMany()` into real SQL |
| Server Component | A React component that renders on the server; can fetch data directly, ships no JS of its own |
| Client Component | A component marked `"use client"`; runs in the browser, can use state/effects/events |
| `packages/shared` | The plain TypeScript types both the frontend and backend agree on |