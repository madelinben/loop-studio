<!--
Sync Impact Report:
- Version change: N/A → 1.0.0 (initial ratification)
- Added sections: All (initial constitution)
- Templates requiring updates:
  - ✅ plan-template.md (no changes needed - constitution compatible)
  - ✅ spec-template.md (no changes needed - constitution compatible)
  - ✅ tasks-template.md (tests section marked optional per principle)
- Follow-up TODOs: None
-->

# Loop Studio Constitution

## Core Principles

### I. TypeScript-First Development

All application logic MUST be implemented in TypeScript. This includes:
- All SvelteKit route handlers and load functions
- All library code in `src/lib/`
- All server-side logic in `src/lib/server/`
- All utility functions and shared modules
- Configuration files where TypeScript is supported (vite.config.ts, drizzle.config.ts)

**Rationale**: TypeScript provides compile-time type safety, better IDE support, and self-documenting code that reduces bugs and improves maintainability.

### II. Primitive UI Components (Storybook-Driven)

All user-facing UI components MUST be developed as primitive, reusable components in Storybook first.

**Component Organization** (in `src/lib/components/`):
```
components/
├── primitives/          # Atomic building blocks
│   ├── buttons/         # Button, IconButton, ToggleButton
│   ├── fields/          # Input, Select, Checkbox, Slider, Range
│   ├── typography/      # Text, Heading, Label, Caption
│   └── feedback/        # Spinner, Progress, Toast, Badge
├── composites/          # Composed from primitives
│   ├── cards/           # Card, AudioCard, ProjectCard
│   ├── navigation/      # NavBar, Sidebar, Breadcrumb, Tabs
│   ├── modals/          # Modal, Dialog, Drawer
│   └── forms/           # FormField, SearchBar, FileUpload
├── audio/               # Domain-specific audio components
│   ├── waveform/        # WaveformDisplay, WaveformEditor
│   ├── controls/        # PlayButton, VolumeSlider, Timeline
│   ├── mixer/           # Track, Channel, Fader
│   └── effects/         # EffectRack, EffectKnob, Visualizer
└── layout/              # Page-level layout components
    ├── containers/      # Container, Grid, Stack, Flex
    └── sections/        # Header, Footer, Sidebar, Main
```

**Storybook Stories** (in `src/stories/`):
- Stories MUST mirror the component directory structure
- Each component MUST have a corresponding `.stories.svelte` file
- Stories MUST demonstrate all component variants and states
- Stories MUST be purely visual—no business logic

**Rationale**: Storybook-first development ensures components are reusable, testable in isolation, and have consistent APIs before integration.

### III. SvelteKit Architecture

The project uses SvelteKit as the full-stack framework with the following conventions:

**Directory Structure**:
- `src/routes/` - Page routes and API endpoints (+page.svelte, +server.ts, +layout.svelte)
- `src/lib/` - Shared library code (aliased as `$lib`)
- `src/lib/server/` - Server-only code (aliased as `$lib/server`)
- `src/lib/components/` - All UI components (organized per Principle II)
- `src/lib/stores/` - Svelte stores for client-side state management
- `src/lib/utils/` - Utility functions and helpers
- `src/lib/types/` - Shared TypeScript types and interfaces

**Data Fetching Strategy**:
- Use SvelteKit's `+page.server.ts` load functions for initial page data
- Use experimental `remoteFunctions` for type-safe client-to-server calls
- Use Svelte 5 runes (`$state`, `$derived`, `$effect`) for reactive state
- For complex data caching requirements, consider `@tanstack/svelte-query`
- Invalidation via `invalidate()` and `invalidateAll()` for cache busting

**Rationale**: Following SvelteKit conventions ensures consistent architecture, optimized SSR/CSR, and leverages framework-provided patterns.

### IV. Minimal Database Usage (MVP Phase)

For the initial MVP deliverable, database usage MUST be minimal:
- Focus on audio manipulation and song generation features
- Use Drizzle ORM with PostgreSQL for persistence when required
- Schema definitions in `src/lib/server/db/schema.ts`
- Database operations in `src/lib/server/db/` directory
- Avoid premature optimization—start with simple data structures

**Database Conventions**:
- All migrations via `drizzle-kit` commands
- Environment variables for connection strings (DATABASE_URL)
- Type-safe queries using Drizzle's query builder

**Rationale**: The MVP focuses on core audio functionality; complex data persistence can be added incrementally as features mature.

### V. Environment Configuration

All configuration URLs, API keys, and secrets MUST be stored in environment variables:
- `.env` file for local development (gitignored)
- `.env.example` file with placeholder values (committed)
- Access via `$env/dynamic/private` for server-side secrets
- Access via `$env/static/public` for public config (prefixed with `PUBLIC_`)

**Never** commit actual secrets, API keys, or credentials to version control.

**Rationale**: Environment-based configuration enables secure, portable deployments across development, staging, and production environments.

### VI. Code Quality Enforcement

All code MUST pass linting and formatting checks before being considered complete:

**Required Checks** (run via npm scripts):
- `pnpm lint` - Biome linter
- `pnpm format` - Biome formatter
- `pnpm check` - svelte-check for TypeScript and Svelte validation

**Biome Configuration**:
- Tab indentation, single quotes, semicolons
- 100 character line width
- Svelte-specific rule overrides for runes compatibility

**Rationale**: Consistent code formatting reduces cognitive load, prevents style debates, and catches errors early.

### VII. No Automated Tests (MVP Phase)

This project does NOT require automated tests for the MVP phase:
- Focus development time on core audio features
- Manual testing through Storybook and browser
- Tests may be added in future phases if needed

**Rationale**: For a creative tool MVP, rapid iteration on audio features takes priority over test coverage. Testing discipline can be introduced when the product stabilizes.

## Project Structure

### Source Organization

```
loop-studio/
├── src/
│   ├── app.html                 # HTML template
│   ├── app.d.ts                 # App-level type declarations
│   ├── lib/
│   │   ├── index.ts             # Library exports
│   │   ├── components/          # UI components (per Principle II)
│   │   ├── stores/              # Svelte stores
│   │   ├── utils/               # Utility functions
│   │   ├── types/               # TypeScript types
│   │   ├── assets/              # Static assets (images, icons)
│   │   └── server/
│   │       ├── db/              # Drizzle database
│   │       │   ├── index.ts     # DB client export
│   │       │   └── schema.ts    # Schema definitions
│   │       └── [services]/      # Server-side services
│   ├── routes/
│   │   ├── +layout.svelte       # Root layout
│   │   ├── +page.svelte         # Home page
│   │   └── [feature]/           # Feature routes
│   └── stories/                 # Storybook stories (mirrors components/)
├── static/                      # Static files served as-is
├── .storybook/                  # Storybook configuration
├── biome.json                   # Biome linter/formatter config
├── svelte.config.js             # SvelteKit configuration
├── vite.config.ts               # Vite configuration
├── drizzle.config.ts            # Drizzle ORM configuration
├── tsconfig.json                # TypeScript configuration
└── package.json                 # Dependencies and scripts
```

## Development Workflow

### Feature Implementation Process

1. **Component Development** (if UI required):
   - Create component in `src/lib/components/[category]/`
   - Create corresponding story in `src/stories/[category]/`
   - Develop and test in Storybook isolation

2. **Route Implementation**:
   - Create route files in `src/routes/`
   - Use load functions for data fetching
   - Compose UI from library components

3. **Quality Gates**:
   - Run `pnpm biome:check` to verify linting and formatting
   - Run `pnpm check` for TypeScript validation
   - Visual verification in Storybook and browser

### Package Management

- Use `pnpm` exclusively for package management
- Lock file (`pnpm-lock.yaml`) MUST be committed
- Prefer exact versions for critical dependencies

## Governance

### Amendment Process

1. Propose changes to constitution principles
2. Document rationale and impact
3. Update version according to semantic versioning:
   - MAJOR: Breaking changes to principles or architecture
   - MINOR: New principles or significant expansions
   - PATCH: Clarifications or typo fixes
4. Update dependent templates if affected

### Compliance

- All feature implementations MUST align with these principles
- Deviations require explicit justification in the feature specification
- Use `.specify/` documentation for feature planning and tracking

**Version**: 1.0.0 | **Ratified**: 2024-12-20 | **Last Amended**: 2024-12-20
