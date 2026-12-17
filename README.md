# Thematic Online Magazine

A web application for a thematic online magazine (sports, fashion, travel, technology,
psychology, etc.). Readers browse rubrics, read articles with photos and videos, take
polls and quizzes, comment on and share articles on social media, and save favorite
articles into their own collections. Part of the content is free (ad-supported), part
is premium-only (ad-free, with exclusive photos/videos and branded partner content).

## Features

- **Content** — rubrics, articles with media, special themed issues ("Issue of the Month")
- **Interactivity** — polls, scored quizzes, comments, social media sharing
- **Reader profile** — saved articles, personal collections, interest-based recommendations
- **Subscriptions** — free ad-supported access / premium ad-free with exclusives,
  simulated checkout
- **Partnerships** — branded ad integrations within articles
- **Notifications** — new issue releases, exclusive content, partner promotions
- **Admin panel** — article lifecycle (draft → review → published → archived),
  category CRUD, monthly issue creation, comment moderation queue, partner and
  ad campaign CRUD, reports dashboard

## Stack

- **Backend:** `apps/api` — NestJS 12, TypeORM, PostgreSQL. REST API + Swagger.
  All business logic lives here.
- **Frontend:** `apps/web` — Next.js (App Router) + TypeScript. No API routes with
  logic — UI and REST API calls only.
- **Database:** PostgreSQL in Docker (`docker-compose.yml`).
- npm workspaces monorepo.

The architecture and the design patterns applied (Factory Method, Builder, Composite,
State, Strategy, Proxy, Decorator, Observer, Chain of Responsibility, Adapter,
Template Method, Singleton) are documented in [`docs/patterns.md`](docs/patterns.md).

## Structure

```
apps/
  api/   — NestJS application (controllers → services → repositories)
  web/   — Next.js application (public site + /admin panel)
docs/
  patterns.md          — design pattern map and where each one is applied
  use-case-diagram.puml — PlantUML use case diagram (Guest/Reader/Author/Admin)
  class-diagram.puml    — PlantUML class diagram, GoF patterns color-coded by stereotype
  er-diagram.puml       — PlantUML entity-relationship diagram of the database
  images/               — rendered PNGs of the three diagrams above, embedded in report.md
  report.md             — coursework report (Ukrainian), follows the assignment's required structure
docker-compose.yml
.env.example
```

## Running locally

Prerequisites: Node.js 22+, Docker Desktop.

```bash
# 1. Install dependencies (root install pulls in both workspaces)
npm install

# 2. Environment variables
cp .env.example .env

# 3. Start PostgreSQL
docker compose up -d

# 4. Build the API once, then apply migrations and load demo data
npm run build:api
npm run migration:run --workspace api
npm run seed --workspace api

# 5. Backend (http://localhost:3000, Swagger at /api/docs)
npm run dev:api

# 6. Frontend (defaults to http://localhost:3000 too — mind the port)
npm run dev:web
```

> If ports 3000 clash between api and web, set `PORT` for Nest in `.env`
> (e.g. 4000) and/or pass `-p` to `next dev`.
>
> If port 5432 is already taken by another PostgreSQL instance on your
> machine, change `POSTGRES_PORT`/`DB_PORT` in `.env` (e.g. 5433).

Demo accounts created by the seed script (password for all: `password123`):
`admin@magazine.test`, `author@magazine.test`, `reader@magazine.test`.
Log in as `admin@magazine.test` and open `/admin` on the frontend for the
admin panel.

## Useful scripts (from the root)

| Command | What it does |
|---|---|
| `npm run dev:api` | Run the Nest API in watch mode |
| `npm run dev:web` | Run the Next.js dev server |
| `npm run build:api` / `build:web` | Production build |
| `npm run lint` | Lint both apps (`oxlint` for api, `eslint` for web) |
| `npm run test:api` | API unit tests (vitest) |
| `npm run migration:generate --workspace api -- <path>` | Generate a migration from entity changes (requires a build first) |
| `npm run migration:run --workspace api` | Apply pending migrations |
| `npm run seed --workspace api` | Reset and load demo data (requires a build first) |

## Design documentation

- [`docs/patterns.md`](docs/patterns.md) — where each of the 12 GoF patterns lives
  in the codebase, plus the "patterns working together" scenario
  (`ArticlesService.read()` = Factory Method → Strategy → Proxy → Decorator).
- [`docs/use-case-diagram.puml`](docs/use-case-diagram.puml) — actors
  (Guest/Reader/Author/Admin) and their use cases.
- [`docs/class-diagram.puml`](docs/class-diagram.puml) — class diagram with each
  pattern's classes colored by a `<<PatternName>>` stereotype, plus the
  `ArticlesService.read()` scenario wiring four patterns together.
- [`docs/er-diagram.puml`](docs/er-diagram.puml) — entity-relationship diagram
  of the PostgreSQL schema.
- [`docs/report.md`](docs/report.md) / [`docs/report.pdf`](docs/report.pdf) —
  the full coursework report (Ukrainian), structured per the assignment's
  required sections (use case diagram, class diagram with patterns, tech
  stack, code walkthrough, results with live UI screenshots, repo link).

Open the `.puml` files with a PlantUML renderer (VS Code "PlantUML" extension,
IntelliJ plugin, or plantuml.com/plantuml) to view the diagrams.

## Development status

All 12 design patterns, REST modules (auth, categories, articles, issues,
comments, interactive/polls+quizzes, collections, subscriptions, ads/partners,
admin reports), the public Next.js frontend, and the admin panel (article
lifecycle management, category/issue CRUD, comment moderation, reports) are
implemented and covered by unit tests (`apps/api`, vitest). Progress by step
and pattern is tracked in `docs/patterns.md` and the commit history.
