# 6ixxy — my build guide

This is the lesson I keep for myself: not what every file *is* (that's `ARCHITECTURE.md`), but what I actually need to *do*, in what order, every time I want to add something new to 6ixxy — and the handful of concepts (the database, `.env`, `packages/shared`) that everything else depends on understanding properly. I'm writing this so that six months from now, if I want to add a new feature without asking for help on every step, I know exactly where to start and what I can't skip.

## The big picture first

Every feature that stores real data touches up to five layers, always in this order:

1. **The database** — decide what the new data looks like, teach Prisma about it, apply it for real.
2. **The backend** — build the module that validates requests, applies business rules, and talks to the database.
3. **`packages/shared`** — describe that same data shape in plain TypeScript so the frontend knows what it's getting.
4. **The frontend API layer** — add functions that know how to call the new backend routes.
5. **The frontend UI** — the actual pages and components a person sees and clicks.

The order matters. If I build frontend UI before the backend endpoint it calls actually exists and works, I'm debugging two unknowns at once (is my UI code wrong, or is the API wrong?) instead of one. Backend first, tested on its own, every time.

Not every change needs all five layers. A lot of what feels like "a new feature" is really just a small edit to something that already exists — and the first real skill here is telling the difference.

## Deciding what I actually need to build

Before writing any code, I ask myself these questions, in order:

**Is this a brand-new "thing," or a change to something that already exists?**

A brand-new thing — Brand, Order, Review, something that didn't exist as a concept before — needs its own Prisma model and its own backend module (a new folder under `apps/api/src` with its own controller, service, module, and DTOs). A change to something that already exists — like adding a `nicotineStrengthMg` field to Product, or adding `brandId` to Product — means editing the *existing* model, DTO, service, and controller. I don't create a new module just because a field was added; `products.module.ts` doesn't change at all when `Product` gets a new field, because the module file only wires together the controller and service, and neither of those needed a new file either.

**Does this feature need to remember anything permanently?**

If the answer is yes — it needs to still be true after a server restart, or be visible to a different customer, or to me on a different device — it needs a database change. If the answer is no — it's a pure frontend behavior, like which tab is currently selected, or a toggle that resets every time the page reloads — it needs no database work and no backend work at all. Not every feature touches the backend.

**Does the frontend need a URL to call that doesn't exist yet?**

If yes, I need at least one new DTO (to validate what comes in), one new service method (to do the work), and one new controller route (to expose it as a URL). If the data I need is already being returned by an existing endpoint (even as part of a larger response, like `category` nested inside a product), I might not need anything new on the backend at all — I just need the frontend to read a field that's already there.

**Who needs to see or touch this — customers, me (the owner), or both?**

This decides two things: whether the controller route gets `@UseGuards(JwtAuthGuard, RolesGuard)` + `@Roles(Role.OWNER)` on it (owner-only) or is left open (public, like `GET /categories`), and whether I build the UI for it under `apps/web/src/app/admin/...` or somewhere a customer would actually encounter it. A good number of 6ixxy's routes are public for *reading* and owner-only for *writing* — `GET /brands` is open to anyone, but `POST /brands` requires the owner's token. That split (public read, owner-only write) is the normal shape for almost everything in this project; I should assume it unless there's a specific reason not to.

**Does an existing piece already do 90% of what I need?**

Before building something from scratch, I check whether an existing module's pattern already fits. Brands were built by copying the categories module almost exactly and adding one thing (the many-to-many link to categories). That's not cutting corners — it's the whole point of every module following the same Controller → Service → Prisma shape: once I've built one well, every new "simple CRUD thing" (a new noun with a name, maybe a description, owner manages it) is 90% copy-and-adjust.

## Building a brand-new feature, step by step

This is the actual checklist, using Brands as the real example since I just built it.

**1. Design the data shape in plain English first, before any code.**
"A Brand has a name, a URL-friendly slug, an optional description, and can belong to several categories at once (not just one)." Getting this sentence right before touching a file saves a lot of rework — the Brand/Category many-to-many decision came from exactly this kind of plain-English thinking, and I changed my mind once (from "one category per brand" to "several") before writing a line of schema.

**2. Add or edit the Prisma model in `apps/api/prisma/schema.prisma`.**
This file is the single source of truth for the database's structure — nothing else defines it. A brand-new "thing" gets a whole new `model` block; a change to an existing thing means editing its existing block. Relations need two things on each side: the foreign key field and the relation field pointing at the actual model, e.g. `brandId String?` plus `brand Brand? @relation(fields: [brandId], references: [id])`. A many-to-many relation (like Brand↔Category) is even simpler — just a list field naming the other model on *both* sides (`categories Category[]` on Brand, `brands Brand[]` on Category) — Prisma manages the hidden join table on its own, no extra work needed.

**3. Generate and apply the migration.**
```bash
cd apps/api
npx prisma migrate dev --name add_brands
```
This is Prisma comparing what `schema.prisma` now says against what the real database currently looks like, writing the exact SQL needed to close that gap into a new timestamped folder under `prisma/migrations/`, running that SQL against the local database, and regenerating the Prisma Client — which is the part that makes `this.prisma.brand.findMany()` a real, typed, autocompleting thing in my code afterward. I never hand-edit an old migration file or the database directly through some other tool — every change to the database's shape goes through this command, so the history in `prisma/migrations/` is a complete, trustworthy record of how the database got to its current shape. If I ever skip this step and just write code assuming a field exists, I get errors like "Property 'brand' does not exist on type 'PrismaService'" — that error means exactly one thing: the migration hasn't been run (or the Prisma Client hasn't been regenerated) yet.

**4. Create the backend module folder.**
For a brand-new thing: `apps/api/src/<feature>/` containing `<feature>.module.ts`, `<feature>.controller.ts`, `<feature>.service.ts`, and a `dto/` folder with `create-<feature>.dto.ts` and `update-<feature>.dto.ts` (the update DTO is almost always just `extends PartialType(Create<Feature>Dto)` — same rules, every field made optional, since a PATCH only sends what's changing). The service holds the actual logic and the only code that talks to Prisma; the controller only defines routes and guards and calls the service; the DTOs define what shape of request body is acceptable before the controller method ever runs.

**5. Register the new module in `apps/api/src/app.module.ts`.**
Add the import, add it to the `imports` array. This step is easy to forget, and forgetting it produces a confusing symptom: every file is written correctly, the code compiles, but the route returns a 404 as if it doesn't exist — because NestJS genuinely doesn't know the module exists until it's listed here.

**6. Test the backend alone, before writing any frontend code.**
Hit the new endpoints directly — curl, Postman, Insomnia, or just the browser for GET routes — with the real owner token for anything guarded. Confirm create/list/update/delete all actually work against the real database before a single line of frontend code depends on them. This is the step that turns "is my UI broken or is my API broken" into just one question instead of two, and it's exactly how every backend module in this project got built originally, resource by resource, each one tested for real before moving to the next.

**7. Update `packages/shared/src/index.ts`.**
Add the new type (`Brand`), and update any existing type whose shape changed (`Product` losing its `brand: string` and gaining `brandId: string | null` + `brand: Brand | null`). This is a manual step — nothing does it automatically — and it's the one I'm most likely to forget, because the backend will work completely fine without it. The symptom when I forget it is TypeScript errors in the frontend about a property "not existing," even though the API is actually returning it correctly.

**8. Add functions to `apps/web/src/lib/api.ts`.**
Thin wrapper functions around the shared `request<T>()` helper — `getBrands()`, `createBrand()`, `updateBrand()`, `deleteBrand()` — each one just naming the URL, the HTTP method, and the expected return type. No component should ever call `fetch` on its own; every single API call in the whole frontend goes through this one file, which is what made it possible to add things like automatic `Authorization` headers and typed errors in exactly one place instead of forty.

**9. Build the frontend pieces.**
The admin page, if I manage this data (`apps/web/src/app/admin/<feature>/page.tsx`), and/or the customer-facing piece, if customers see or interact with it directly (a new page, or new sections bolted onto existing components like `CategoryGrid`). I reuse the existing UI kit (`Button`, `Input`, `EmptyState`, `Badge`) rather than writing new styled elements from scratch — that consistency is what makes every admin page look and behave the same way without extra effort.

**10. Wire up navigation.**
A new admin page needs a link added to the sidebar in `apps/web/src/app/admin/layout.tsx`, or it's unreachable except by typing the URL directly. A new customer-facing page needs a `<Link>` somewhere a customer would actually find it.

**11. Test the whole thing end-to-end in the browser**, as the actual role that would use it (logged in as the owner for admin features, logged out or as a customer for public ones).

**12. Commit and push.** Every feature, not just at milestones — a feature that only exists on one machine because it was never committed is a real risk, and it's happened once already (several page files survived a laptop migration only because they happened to be dragged over by hand, not because git had them).

### The lighter case: when the backend already does what I need

Orders management in the admin area is the counter-example worth remembering: `GET /orders` and `PATCH /orders/:id/status` already existed, built back when the orders feature first shipped, fully guarded and working — nobody had just built the admin *page* for it yet. In that case the whole checklist collapses to steps 7 through 11 only: update the shared `Order` type to include the customer's info, add `getAllOrders()` / `updateOrderStatus()` to `api.ts`, build the page, add the nav link, test it. No schema change, no migration, no new module, because the backend work was already done. Before starting any "new" feature, it's worth checking whether this is actually the case — it's a much faster path when it is.

## How the database is actually handled

Postgres is the real database — an actual running program, in a Docker container on my machine locally, that stores every row of real data. I never interact with it directly by hand; Prisma sits between my code and it as a translator.

`schema.prisma` is where I describe, in a simple readable syntax, what the database *should* look like — its tables (called "models" here), their fields, and how they relate to each other. This file is the single source of truth. If I ever changed the database's structure some other way — through a database GUI tool, or a one-off SQL command — without also updating this file, the file and the real database would silently disagree with each other, and the next migration would likely fail or do the wrong thing. Every structural change to the database goes through this file, always.

A **migration** is the record of one specific change. Running `npx prisma migrate dev --name something` does three things in order: it looks at the difference between what `schema.prisma` now says and what the database currently has, it writes the exact SQL needed to close that gap into a new file under `prisma/migrations/` (named with a timestamp, so they're naturally in order), and it runs that SQL against the real local database. Each migration file is permanent history — I never go back and edit an old one, even for a tiny fix; a mistake gets corrected with a *new* migration, the same way a mistake in accounting gets corrected with a new entry, not by erasing the old one. This is also exactly why, if two people (or two machines) both have this repo, running `npx prisma migrate dev` (or `prisma migrate deploy` in production) brings their database in sync with everyone else's, because they're all replaying the exact same history of SQL files.

Relations between models always need the same two-line pattern: a plain field holding the related row's id (`categoryId String?`), and a field with the `@relation(...)` attribute that turns that id into the actual related object in code (`category Category? @relation(fields: [categoryId], references: [id])`). A many-to-many relation, like Brand and Category now have, skips the id field entirely — both models just list the other as an array (`categories Category[]` / `brands Brand[]`), and Prisma quietly creates and manages a hidden join table to make that work, with no extra model or migration thinking required on my part beyond writing those two lines.

Once a migration has run, the Prisma Client — a library of fully-typed TypeScript code — gets automatically regenerated to match. That's the part that makes `this.prisma.brand.findMany({ where: { categories: { some: { id: categoryId } } } } )` a real, autocompleted, type-checked line of code instead of a guess. If I ever see an error like "Property 'brand' does not exist on type 'PrismaService'," it means exactly one thing: the migration hasn't been applied (or at minimum, `npx prisma generate` hasn't been re-run) since the schema changed — not that my code is wrong.

## `.env` — what it actually is

A `.env` file holds settings and secrets that are specific to where the code is running, or that must never be made public: database connection strings, API keys, the secret used to sign login tokens. The code reads these with `process.env.VARIABLE_NAME` — for example, `UploadsService` reads `process.env.AWS_REGION` and `process.env.AWS_S3_BUCKET` to know which AWS account and bucket to upload to, without that information ever being written directly into the code.

`apps/api/.env` is listed in `.gitignore` and must never be committed. The reason is permanent, not just "keep it tidy": if a secret is ever committed to git, it's in that repository's history forever, even if I delete the file in a later commit — anyone who ever clones the repo, or anyone with access to it at any point, can dig through the history and find the old value. The only real fix for a leaked secret is to treat it as compromised and generate a brand new one (rotate the Mailgun key, change `JWT_SECRET`, create new AWS credentials), not to just remove it from the latest commit.

`apps/api/.env.example` is the public twin, committed to git on purpose: the exact same variable *names* as the real `.env`, but with placeholder values instead of real ones. Its whole purpose is so that anyone setting this project up on a new machine (including me) knows exactly which variables need to be filled in, without ever being able to see what the real production/live values actually are.

The website side (`apps/web`) reads exactly one environment variable, `NEXT_PUBLIC_API_URL` — and that's not a coincidence. All of 6ixxy's actual secrets (database password, JWT secret, Mailgun key, AWS credentials) live only on the backend, because the backend is the only thing that ever talks directly to the database, to Mailgun, or to AWS. The frontend never needs its own copies of any of those, because it never talks to those services directly either — it only ever talks to the backend API, which already knows how to authenticate to everything else on the frontend's behalf. This is one of the real reasons the three-client, one-backend architecture matters: secrets exist in exactly one place.

When a future feature needs a new secret (an Uber Direct API key, eventually, most likely), the pattern repeats exactly: add the real value to `apps/api/.env`, add a placeholder line with the same variable name to `apps/api/.env.example`, add a row describing it to the environment variable table in `README.md`, and read it with `process.env.THE_NEW_VARIABLE` inside whichever service needs it — almost certainly a new one, structured the same way `UploadsService` and `EmailService` already are: a small service whose only job is talking to one outside thing, imported by whichever feature module needs it.

## `packages/shared` — what it's for, and why it's manual

This is one file, `packages/shared/src/index.ts`, holding plain TypeScript interfaces — `Product`, `Category`, `Brand`, `Order`, and so on — describing what each piece of data looks like. Both `apps/web` (today) and `apps/mobile` (eventually) import these same type definitions, which is what lets the frontend know, while I'm still typing code, that `product.brand.name` is valid but `product.brandName` isn't — without this file, every API response would be untyped, and a typo like that would only ever be caught by a runtime crash, not by the editor warning me while I write it.

The one thing worth remembering clearly: Prisma already generates its own types for the backend automatically, from `schema.prisma`, every time a migration runs — but that's not the same file as this one, and the two are related only by me keeping them in sync by hand. There are two real reasons this file isn't just auto-generated from Prisma instead: first, what the database stores and what the API actually returns to a client aren't always identical (a `User` row has a `passwordHash` field in the database that should never appear in any API response, for instance); second, and more importantly for 6ixxy specifically, a future mobile app built with Expo won't have Prisma installed at all — it's a backend-only tool — so `packages/shared` has to be a plain, framework-agnostic set of types that any client can use, web or mobile, regardless of what's running on the server.

The practical consequence is that whenever a Prisma model's shape changes — a new field, a changed field, a relation replacing a plain field (exactly like `Product.brand` going from a plain string to a real `Brand` relation) — I have to remember to make the matching edit to `packages/shared/src/index.ts` by hand, as its own explicit step. Forgetting this is the single most common way to end up confused, because the symptom is misleading: the backend is completely correct and returning the right data, but the *frontend* throws TypeScript errors insisting a field doesn't exist, because the shared type file still describes the old shape.

## How it's all connected — the full chain

Putting all of the above together, here's the complete path data actually travels, for something like a brand getting created:

`schema.prisma` describes the shape I want → `npx prisma migrate dev` turns that into a real SQL migration file and applies it to the actual Postgres database, then regenerates the Prisma Client's types → the NestJS module (DTO validates the incoming request's shape, the service calls the now-correctly-typed Prisma Client to read/write the database, the controller exposes it all as a guarded or public URL) is the only code that ever touches the database directly → `packages/shared` is where I manually re-describe that same data shape in plain TypeScript, for every client to agree on → `apps/web/src/lib/api.ts` has typed functions, built on `packages/shared`'s types, that know how to call those URLs correctly, attach the right headers, and handle errors consistently → React pages and components call those functions and render whatever comes back, as either a Server Component (fetching directly during render, no spinner) or a Client Component (`"use client"`, fetching after the page loads, for anything interactive) → and running through all of it, `.env` holds the handful of real secrets (database connection, JWT signing key, Mailgun, AWS) that only the backend ever sees or needs, keeping every outside credential in exactly one place instead of scattered across three clients.

Every feature I've built so far — categories, brands, products, orders, coupons, reviews — followed this exact same chain, in this exact same order. Knowing the chain is knowing how to build the next one.