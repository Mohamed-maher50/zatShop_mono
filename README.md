# ZatShop

ZatShop is an Arabic e-commerce platform for beauty products, personal care,
cleaning supplies, and home essentials. The repository is organized as a
Turborepo containing the storefront, API, and shared packages.

## Frontend design specification

This section is the source of truth for the storefront visual direction and
implementation rules. Update it whenever a design decision is approved.

### Design direction

The approved direction is **Botanical Swiss Editorial**: a product-heavy
marketplace that combines a strict Swiss grid with the calm, premium character
of an editorial beauty and lifestyle store.

Visual reference:
[Dribbble reference](https://cdn.dribbble.com/userupload/48399091/file/9d26bd2e999649d354a2886a7117f6ae.jpg?resize=752x&vertical=center)

Related style names and search terms:

- Swiss Grid E-commerce
- Editorial Minimalist Store
- Monochrome E-commerce UI
- Modular Commerce Design
- Minimal Neo-Brutalist Shop
- Luxury Editorial Marketplace
- Bento Grid Online Store

### Visual principles

- Use a precise modular grid with thin dividers and clear alignment.
- Keep the interface mostly monochrome so product photography provides the
  visual variety.
- Use warm off-white surfaces instead of a harsh pure-white page background.
- Use large, confident editorial typography with generous whitespace.
- Prefer sharp corners or a restrained radius; avoid overly soft card styling.
- Use dark, simple calls to action and a botanical green accent.
- Integrate promotional banners into the product grid instead of separating
  them into visually unrelated sections.
- Make search, category navigation, filtering, and product comparison more
  prominent than decorative content.
- Differentiate beauty, cleaning, and home departments primarily through
  imagery and content. Do not assign an uncontrolled color system to every
  category.

Recommended color distribution:

- 80% porcelain, white, and other light surfaces.
- 15% charcoal, typography, and neutral structure.
- 5% botanical green for actions, focus, and emphasis.

## Approved light color palette

This is the approved target palette. It is documented here first and has not
yet been applied to the application CSS.

| shadcn token             | Value     | Intended use                                 |
| ------------------------ | --------- | -------------------------------------------- |
| `background`             | `#F7F6F1` | Warm porcelain page background               |
| `foreground`             | `#20221F` | Primary text and high-emphasis icons         |
| `card`                   | `#FFFFFF` | Product cards, panels, and elevated surfaces |
| `card-foreground`        | `#20221F` | Text on cards                                |
| `popover`                | `#FFFFFF` | Menus, dialogs, and floating surfaces        |
| `popover-foreground`     | `#20221F` | Text on floating surfaces                    |
| `primary`                | `#26382E` | Main actions and brand emphasis              |
| `primary-foreground`     | `#FAFAF7` | Content on the primary color                 |
| `secondary`              | `#E8ECE5` | Secondary actions and quiet sections         |
| `secondary-foreground`   | `#28322C` | Content on secondary surfaces                |
| `muted`                  | `#EFEFEA` | Subtle backgrounds and inactive regions      |
| `muted-foreground`       | `#656961` | Supporting text with accessible contrast     |
| `accent`                 | `#DCE8D8` | Hover, selection, and gentle emphasis        |
| `accent-foreground`      | `#243128` | Content on accent surfaces                   |
| `destructive`            | `#B64A3C` | Errors and destructive actions               |
| `destructive-foreground` | `#FFFFFF` | Content on destructive surfaces              |
| `border`                 | `#D9DAD3` | Decorative grid lines and separators only    |
| `input`                  | `#7B8078` | Boundaries of interactive form controls      |
| `ring`                   | `#5F7562` | Keyboard focus indicators                    |

`sidebar-*` tokens should mirror the equivalent core semantic tokens. Use
`chart-*` tokens only for data visualization; they must not become an
alternative application color palette.

The dark-theme palette has not been approved yet. Do not derive or ship one
without reviewing its contrast independently.

## Mandatory shadcn component workflow

These rules apply before creating or styling any storefront component.

1. Search the shadcn registry for an existing component before writing a new
   component.
2. If a suitable component exists, install it from `apps/web`:

   ```sh
   pnpm exec shadcn add <component-name>
   ```

3. Use the installed shadcn component as the base. Do not build a duplicate
   custom component from scratch.
4. Change theme colors only in `apps/web/app/globals.css` by editing the
   existing shadcn semantic tokens.
5. Do not create application-specific CSS variables. New variables such as
   `--brand-green`, `--natural-700`, or `--product-border` are prohibited.
6. Do not place hex, RGB, HSL, or OKLCH colors inside React components.
7. Do not use fixed Tailwind palette colors for application UI, such as
   `text-gray-600`, `bg-green-500`, or `border-slate-200`. Use semantic classes
   such as `text-foreground`, `text-muted-foreground`, `bg-primary`,
   `bg-accent`, `border-border`, `border-input`, and `ring-ring`.
8. Do not edit the visual theme independently inside each installed shadcn
   component. Prefer global tokens, existing variants, props, and composition.
9. Tailwind utilities remain valid for layout, spacing, sizing, typography,
   responsiveness, and state selectors. Visual color decisions must resolve to
   shadcn semantic tokens.
10. If the registry does not contain the required component, document the
    search result and reuse existing primitives before creating a small custom
    component.

Exceptions are limited to colors that are content rather than interface theme:
product color swatches, product photography, user-generated media, and official
third-party brand assets. These colors must not be promoted into new theme
variables.

## Accessibility requirements

The target is **WCAG 2.2 Level AA**.

- Normal text must have a contrast ratio of at least `4.5:1`.
- Large text and essential UI graphics must have at least `3:1`.
- Interactive control boundaries and visible focus indicators must have at
  least `3:1` against adjacent colors.
- Never communicate availability, errors, selection, or status using color
  alone. Pair color with text, an icon, or another visible cue.
- Preserve a visible keyboard focus indicator with a practical minimum width
  of `2px`.
- Re-test the rendered interface after token values are converted or changed.

Verified light-theme contrast examples:

| Pair                                      |  Contrast | Result                  |
| ----------------------------------------- | --------: | ----------------------- |
| `foreground` on `background`              | `14.81:1` | AAA                     |
| `primary-foreground` on `primary`         | `11.90:1` | AAA                     |
| `secondary-foreground` on `secondary`     | `11.09:1` | AAA                     |
| `muted-foreground` on `muted`             |  `4.86:1` | AA                      |
| `accent-foreground` on `accent`           | `10.73:1` | AAA                     |
| `destructive-foreground` on `destructive` |  `5.21:1` | AA                      |
| `input` against white                     |  `4.04:1` | AA for UI boundaries    |
| `ring` against white                      |  `4.99:1` | AA for focus indicators |

The `border` token is intentionally subtle and does not reach `3:1`. It is
restricted to decorative grid lines and separators. Any boundary required to
identify or operate a control must use `input` or another qualifying semantic
token.

Accessibility references:

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [Understanding non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast)

## Design decision status

- Visual direction: approved.
- Light color palette: approved and accessibility-adjusted.
- shadcn component and token rules: approved.
- Dark color palette: pending.
- Typography scale and font pairing: pending.
- Spacing, radius, and elevation scales: pending.
- Page-by-page component mapping: pending.

## Using this example

Run the following command:

```sh
npx create-turbo@latest -e with-docker
```

## What's inside?

This Turborepo includes the following:

### Apps and Packages

- `web`: a [Next.js](https://nextjs.org/) app
- `api`: an [Express](https://expressjs.com/) server
- `@repo/ui`: a React component library
- `@repo/logger`: Isomorphic logger (a small wrapper around console.log)
- `@repo/eslint-config`: ESLint presets
- `@repo/typescript-config`: tsconfig.json's used throughout the monorepo
- `@repo/jest-presets`: Jest configurations

Each package/app is 100% [TypeScript](https://www.typescriptlang.org/).

### Docker

This repo is configured to be built with Docker, and Docker compose. To build all apps in this repo:

```
# Install dependencies
pnpm install

# Create a network, which allows containers to communicate
# with each other, by using their container name as a hostname
docker network create app_network

# Build prod using new BuildKit engine
COMPOSE_DOCKER_CLI_BUILD=1 DOCKER_BUILDKIT=1 docker-compose -f docker-compose.yml build

# Start prod in detached mode
docker-compose -f docker-compose.yml up -d
```

Open http://localhost:3000.

To shutdown all running containers:

```
# Stop running containers started by docker-compse
 docker-compose -f docker-compose.yml down
```

### Remote Caching

> [!TIP]
> Vercel Remote Cache is free for all plans. Get started today at [vercel.com](https://vercel.com/signup?/signup?utm_source=remote-cache-sdk&utm_campaign=free_remote_cache).

This example includes optional remote caching. In the Dockerfiles of the apps, uncomment the build arguments for `TURBO_TEAM` and `TURBO_TOKEN`. Then, pass these build arguments to your Docker build.

You can test this behavior using a command like:

`docker build -f apps/web/Dockerfile . --build-arg TURBO_TEAM=“your-team-name” --build-arg TURBO_TOKEN=“your-token“ --no-cache`

### Utilities

This Turborepo has some additional tools already setup for you:

- [TypeScript](https://www.typescriptlang.org/) for static type checking
- [ESLint](https://eslint.org/) for code linting
- [Jest](https://jestjs.io) test runner for all things JavaScript
- [Prettier](https://prettier.io) for code formatting
