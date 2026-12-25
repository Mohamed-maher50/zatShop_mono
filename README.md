
<div align="center">

# ZatShop

### Modern Commerce. Thoughtful Architecture.

An Arabic-first, full-stack e-commerce platform built
with a modular monorepo architecture, type-safe API
integration, reusable packages, and modern frontend
engineering practices.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript)
![Express](https://img.shields.io/badge/Express.js-5-black?style=for-the-badge&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb)
![Turborepo](https://img.shields.io/badge/Turborepo-EF4444?style=for-the-badge&logo=turborepo)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=for-the-badge&logo=reactquery)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker)

[Overview](#overview) •
[Features](#features) •
[Architecture](#architecture) •
[Engineering Highlights](#engineering-highlights) •
[Getting Started](#getting-started)

</div>

---

## Overview

ZatShop is an Arabic-first e-commerce platform designed
for beauty products, personal care, cleaning supplies,
and home essentials.

The project brings together a modern Next.js storefront,
an independent Express.js REST API, and reusable
workspace packages within a Turborepo monorepo.

Its architecture focuses on maintainability, developer
experience, API contract consistency, reusable validation,
internationalization, and predictable server-state
management.

## Features

### Storefront

- Product catalog and category navigation.
- Product discovery and shopping workflows.
- Shopping cart and account-related cart state.
- Checkout and order creation workflows.
- Customer profiles and shipping addresses.
- Arabic-first interface and RTL support.
- Internationalization infrastructure.
- SEO-oriented storefront development.

### Authentication & Account Management

- Authentication infrastructure.
- JWT-based backend authentication.
- NextAuth integration.
- Email account activation workflows.
- Password reset workflows.
- Account security validation.
- Google authentication integration tooling.

### Backend

- Express.js REST API.
- MongoDB data persistence with Mongoose.
- Controllers, services, models, and middleware.
- Request validation using Zod.
- OpenAPI API specification.
- Localized backend messages.
- Email delivery infrastructure.
- Image upload and processing tooling.
- Stripe payment integration dependencies.

### Developer Experience

- Turborepo task orchestration.
- pnpm workspaces.
- Shared validation schemas.
- Shared internationalization packages.
- Shared TypeScript and ESLint configurations.
- Docker and Docker Compose configuration.
- Automated testing infrastructure.
- Conventional commit tooling.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19 |
| Language | TypeScript |
| Backend | Express.js 5 |
| Database | MongoDB |
| ODM | Mongoose |
| Monorepo | Turborepo |
| Package Manager | pnpm Workspaces |
| Server State | TanStack Query v5 |
| Data Tables | TanStack Table |
| API Contracts | OpenAPI |
| API Type Generation | openapi-typescript |
| API Client | openapi-fetch, openapi-react-query |
| Forms | React Hook Form |
| Validation | Zod |
| UI | shadcn/ui, Radix UI, Base UI |
| Styling | Tailwind CSS 4 |
| Authentication | NextAuth, JWT, bcrypt |
| Internationalization | next-intl, i18next |
| URL State | nuqs |
| Payments Tooling | Stripe |
| Email | Nodemailer |
| Image Processing | Sharp, ImageKit |
| Testing | Jest, Supertest, Node.js Test Runner |
| Browser Testing Tooling | Playwright |
| Infrastructure | Docker, Docker Compose |
| Code Quality | ESLint, Prettier, Husky, Commitlint |

## Architecture

ZatShop uses a monorepo architecture to maintain
independent application boundaries while sharing
reusable domain contracts and development tooling.

```mermaid
flowchart TD
    USER[Customer Browser] --> WEB[Next.js Storefront]

    subgraph Frontend
        WEB --> UI[UI Components]
        WEB --> AUTH[NextAuth]
        WEB --> QUERY[TanStack Query]
        QUERY --> CLIENT[Typed OpenAPI Client]
    end

    CLIENT --> API[Express.js REST API]

    subgraph Backend
        API --> MW[Middleware and Validation]
        MW --> CONTROLLERS[Controllers]
        CONTROLLERS --> SERVICES[Services]
        SERVICES --> MODELS[Mongoose Models]
    end

    MODELS --> DB[(MongoDB)]

    subgraph Shared Packages
        ZOD[Validation Schemas]
        I18N[Internationalization]
        CONFIG[Shared Configurations]
    end

    ZOD --> WEB
    ZOD --> API
    I18N --> WEB
    I18N --> API
    CONFIG --> WEB
    CONFIG --> API
```

## Engineering Highlights

### 1. Monorepo Architecture

The repository uses Turborepo and pnpm workspaces
to organize independently developed applications
and reusable internal packages.

Benefits include:

- Centralized dependency management.
- Shared validation and localization.
- Consistent development standards.
- Dependency-aware build orchestration.
- Task caching.
- Reduced configuration duplication.

```mermaid
flowchart TD
    ROOT[ZatShop Monorepo]

    ROOT --> APPS[Applications]
    ROOT --> PACKAGES[Shared Packages]

    APPS --> WEB[Next.js Web]
    APPS --> API[Express API]

    PACKAGES --> ZOD[Shared Zod Schemas]
    PACKAGES --> I18N[Shared i18n]
    PACKAGES --> UI[React UI Package]
    PACKAGES --> LOGGER[Logger]
    PACKAGES --> CONFIG[Shared Configurations]
```

### 2. Contract-Driven API Integration

The backend maintains an OpenAPI specification
that serves as the source for generated frontend
API types.

Instead of manually maintaining every request
and response interface, the frontend uses
generated API contracts.

```mermaid
flowchart LR
    API[Express API] --> SPEC[OpenAPI Specification]
    SPEC --> GEN[openapi-typescript]
    GEN --> TYPES[Generated TypeScript Types]
    TYPES --> CLIENT[openapi-fetch]
    CLIENT --> QUERY[openapi-react-query]
    QUERY --> UI[React Components]
```

This approach helps reduce API contract drift
and improves development-time type checking.

Generate frontend API types:

```bash
pnpm --filter web generate:api
```

Check whether generated types are up to date:

```bash
pnpm --filter web check:api
```

### 3. Server-State Management

TanStack Query provides a dedicated layer for
asynchronous server-state management.

The storefront architecture includes:

- Query-based API integration.
- Server-state caching.
- Shopping-related optimistic state workflows.
- Mutation-driven updates.
- Typed API consumption.
- Separation of server state from UI state.

This reduces the need to manually synchronize
remote data throughout the application.

### 4. Shared Validation

The `@repo/zod` workspace package provides
reusable validation schemas across applications.

```mermaid
flowchart TD
    SCHEMA[Shared Zod Schemas]
    SCHEMA --> WEB[Frontend Validation]
    SCHEMA --> API[Backend Validation]
    WEB --> FORM[React Hook Form]
    API --> REQUEST[Request Validation]
```

Shared schemas help maintain consistent domain
validation rules across application boundaries.

### 5. Internationalization & RTL

ZatShop is designed around Arabic-first commerce.

The localization architecture includes:

- next-intl for the storefront.
- i18next for backend localization.
- Shared localization resources.
- RTL-aware interface components.
- Direction-aware UI testing.

### 6. Backend Separation of Concerns

The backend separates HTTP concerns, business
logic, validation, and database access.

```text
HTTP Request
    ↓
Route
    ↓
Middleware / Validation
    ↓
Controller
    ↓
Service
    ↓
Mongoose Model
    ↓
MongoDB
```

This structure provides a foundation for
maintainable business logic and API testing.

### 7. Testing Strategy

The repository includes testing infrastructure
for both frontend and backend applications.

Backend test areas include:

- Authentication hardening.
- Email activation.
- Password reset contracts.
- Account security.
- API behavior.

Frontend test areas include:

- Shopping cart state.
- Optimistic shopping workflows.
- Checkout and order creation.
- Account and address workflows.
- Page protection.
- SEO.
- UI direction.

Testing tools include Jest, Supertest,
MongoDB Memory Server, Node.js Test Runner,
and Playwright tooling.

## Project Structure

```text
zatShop_mono/
│
├── apps/
│   ├── web/
│   │   ├── src/
│   │   ├── public/
│   │   ├── tests/
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   └── api/
│       ├── config/
│       ├── controllers/
│       ├── middlewares/
│       ├── models/
│       ├── routes/
│       ├── schemas/
│       ├── services/
│       ├── migrations/
│       ├── seed-data/
│       ├── locales/
│       ├── test/
│       ├── openapi.yaml
│       ├── app.ts
│       ├── server.ts
│       └── Dockerfile
│
├── packages/
│   ├── ui/
│   ├── zod/
│   ├── i18n/
│   ├── logger/
│   ├── eslint-config/
│   ├── typescript-config/
│   └── jest-presets/
│
├── docker-compose.yml
├── pnpm-workspace.yaml
├── turbo.json
└── package.json
```

## Workspace Packages

| Package | Responsibility |
|---|---|
| `web` | Next.js e-commerce storefront |
| `@repo/api` | Express.js backend |
| `@repo/zod` | Shared validation schemas |
| `@repo/i18n` | Shared localization resources |
| `@repo/ui` | Reusable React component package |
| `@repo/logger` | Shared logging utilities |
| `@repo/eslint-config` | ESLint configurations |
| `@repo/typescript-config` | TypeScript configurations |
| `@repo/jest-presets` | Shared Jest configuration |

## Design System

The storefront design specification follows
a Botanical Swiss Editorial visual direction.

The design principles emphasize:

- Precise modular grids.
- Editorial typography.
- Warm neutral surfaces.
- Restrained botanical green accents.
- Product-focused visual hierarchy.
- Semantic design tokens.
- Reusable shadcn/ui components.
- WCAG 2.2 AA accessibility targets.

The documented design system is a target
specification. Full implementation and accessibility
compliance require rendered-interface verification.

## Getting Started

### Prerequisites

- A modern Node.js version compatible with Next.js 16
  and the workspace dependencies.
- pnpm 11.5.2.
- MongoDB.
- Docker and Docker Compose (optional).

### 1. Clone the repository

```bash
git clone https://github.com/Mohamed-maher50/zatShop_mono.git

cd zatShop_mono
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create the backend environment file using
the provided example:

```bash
cp apps/api/.env.example apps/api/.env
```

Configure the required database, authentication,
email, and external service settings.

Refer to:

- [API Environment Documentation](apps/api/ENVIRONMENT.md)
- [API Environment Example](apps/api/.env.example)
- [API Documentation](apps/api/README.md)
- [Frontend Documentation](apps/web/README.md)

Never commit real credentials or production secrets.

### 4. Build shared packages

```bash
pnpm exec turbo run build --filter=@repo/zod --filter=@repo/i18n
```

### 5. Start the development environment

```bash
pnpm dev
```

The storefront development server runs at:

```text
http://localhost:3002
```

The backend port depends on its environment
configuration.

## Development Commands

| Command | Description |
|---|---|
| `pnpm dev` | Start workspace development tasks |
| `pnpm build` | Build applications and packages |
| `pnpm lint` | Run workspace linting |
| `pnpm test` | Run workspace test tasks |
| `pnpm format` | Format source files |
| `pnpm clean` | Run workspace cleanup tasks |

### Frontend Commands

```bash
pnpm --filter web dev

pnpm --filter web build

pnpm --filter web test

pnpm --filter web test:ui

pnpm --filter web generate:api

pnpm --filter web check:api
```

### Backend Commands

```bash
pnpm --filter @repo/api dev

pnpm --filter @repo/api build

pnpm --filter @repo/api typecheck

pnpm --filter @repo/api test

pnpm --filter @repo/api test:auth
```

## Docker

The repository includes Dockerfiles for the
frontend and backend, together with Docker
Compose configuration.

Create the required external network if it
does not already exist:

```bash
docker network create app_network
```

Build and start the containers:

```bash
docker compose build

docker compose up -d
```

Stop the containers:

```bash
docker compose down
```

Review environment variables and network
configuration before running the containers.

## Code Quality

ZatShop includes development tooling for
consistent engineering standards.

- TypeScript
- ESLint
- Prettier
- Husky
- lint-staged
- Commitlint
- Conventional Commits
- Shared workspace configurations
- Generated API contract checks

## Roadmap

- [x] Turborepo monorepo architecture
- [x] Next.js storefront
- [x] Express.js REST API
- [x] MongoDB and Mongoose integration
- [x] Shared validation package
- [x] Shared localization package
- [x] OpenAPI specification
- [x] Generated frontend API types
- [x] TanStack Query integration
- [x] Authentication infrastructure
- [x] Docker configuration
- [x] Frontend and backend test infrastructure
- [ ] Complete design-system implementation
- [ ] Expanded end-to-end test coverage
- [ ] Performance benchmarking
- [ ] Accessibility compliance verification
- [ ] Production security review
- [ ] Verified production deployment

## Project Status

ZatShop is an evolving full-stack commerce project.

The repository demonstrates modern frontend
engineering, API contract integration, monorepo
organization, and backend architecture.

Production readiness, payment flows, security,
performance, and accessibility should be
independently verified before commercial use.

## Author

### Mohamed Maher

**Frontend Software Engineer**

Focused on modern frontend architecture,
TypeScript, reusable components, server-state
management, and maintainable web applications.

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github)](https://github.com/Mohamed-maher50)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/mohamed-maher-2937a1204/)

---

<div align="center">

**ZatShop — Built with modern software engineering practices.**

</div>
