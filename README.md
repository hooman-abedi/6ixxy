# 6ixxy

Monorepo for the 6ixxy vape shop: backend API, website, and mobile app, sharing one database.

## Structure

- `apps/api` - NestJS backend (REST API used by both the website and the mobile app)
- `apps/web` - Next.js website (coming in a later step)
- `apps/mobile` - Expo (React Native) app (coming in a later step)
- `packages/shared` - shared TypeScript types used across api/web/mobile

## Local development

Requires: Node.js 20+, Docker Desktop.

    npm install
    docker compose up -d       # starts local Postgres
    npm run dev:api            # starts the API in watch mode on http://localhost:3000
