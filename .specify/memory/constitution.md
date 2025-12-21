<!--
Sync Impact Report:
- Version change: 1.2.0 → 1.3.0 (MINOR - new principles added)
- Added sections:
  - Principle XI: Visual Audio Components
- Modified sections:
  - Principle II: Added audio/visualizer and audio/timeline to component structure
- Removed sections: None
- Templates requiring updates:
  - ✅ plan-template.md (no changes needed - constitution compatible)
  - ✅ spec-template.md (no changes needed - constitution compatible)
  - ✅ tasks-template.md (no changes needed - constitution compatible)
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
│   ├── buttons/         # Button, IconButton, PlayButton
│   ├── fields/          # Input, Select, Checkbox, Slider, Knob
│   ├── typography/      # Text, Heading, Label, Caption
│   └── feedback/        # Spinner, Progress, Toast, Badge
├── composites/          # Composed from primitives
│   ├── cards/           # Card, AudioCard, ProjectCard
│   ├── navigation/      # NavBar, Sidebar, Breadcrumb, Tabs
│   ├── modals/          # Modal, Dialog, Drawer
│   └── forms/           # FormField, SearchBar, FileUpload
├── audio/               # Domain-specific audio components
│   ├── controls/        # TransportBar, VolumeSlider
│   ├── editor/          # CodeEditor
│   ├── timeline/        # Timeline, Playhead
│   ├── visualizer/      # AudioVisualizer (p5.js-based)
│   └── effects/         # EffectRack, Stompbox
└── layout/              # Page-level layout components
    ├── containers/      # Panel, Container, Grid, Stack
    └── sections/        # StudioMain, AssetSidebar, EffectsFooter
```

**Storybook Stories** (in `src/stories/`):
- Stories MUST mirror the component directory structure
- Each component MUST have a corresponding `.stories.svelte` file
- Stories MUST demonstrate all component variants and states
- Stories MUST be purely visual—no business logic
- Stories MUST reuse primitive components from `src/lib/components/primitives/`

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

### VIII. Mobile-First Responsive Design

All visual components MUST be responsive and follow mobile-first design principles:

**Requirements**:
- Design for mobile screens first (320px minimum width), then enhance for larger screens
- Use CSS media queries with `min-width` breakpoints (mobile-first approach)
- All interactive elements MUST be touch-friendly (minimum 44px tap targets)
- Layout MUST adapt gracefully across breakpoints: mobile (320px+), tablet (768px+), desktop (1024px+)
- No horizontal scrolling on any screen size
- Images and media MUST be responsive and not overflow containers

**Breakpoint Strategy** (use Tailwind prefixes):
```css
/* Mobile first - base styles (default) */
/* sm: 640px+ */
/* md: 768px+ (tablet) */
/* lg: 1024px+ (desktop) */
/* xl: 1280px+ */
/* 2xl: 1536px+ */
```

**Rationale**: Mobile-first ensures the core experience works on constrained devices, and progressive enhancement adds richness for larger screens. Most users start on mobile.

### IX. Lightweight Simplicity

Implementation MUST prioritize simplicity and lightweight solutions:

**Requirements**:
- Avoid over-engineering; implement the simplest solution that meets requirements
- Minimize external dependencies; prefer native APIs and built-in features
- Keep bundle sizes small; lazy-load heavy features
- Use progressive enhancement over feature-packed initial loads
- Prefer composition of simple primitives over complex abstractions
- Code should be readable and maintainable by any developer

**Anti-patterns to Avoid**:
- Adding abstraction layers without clear benefit
- Installing packages for simple functionality
- Building for hypothetical future requirements (YAGNI)
- Complex state management when simple stores suffice

**Rationale**: Lightweight implementations load faster, are easier to maintain, and provide better user experience especially on mobile devices.

### X. Styling & Icon Standards

All styling and iconography MUST follow these standards for consistency:

**Tailwind CSS (Required)**:
- All styles MUST be implemented using Tailwind CSS utility classes
- No custom CSS files except for Tailwind imports and CodeMirror/third-party theming
- Use Tailwind's design tokens (colors, spacing, typography) exclusively
- Responsive styles MUST use Tailwind's breakpoint prefixes (`sm:`, `md:`, `lg:`, `xl:`)

**Component Variants with tailwind-variants**:
- Use `tailwind-variants` package for components with multiple variants
- Define variant styles as typed props for compile-time safety
- Example pattern:
```typescript
import { tv } from 'tailwind-variants';

const button = tv({
  base: 'inline-flex items-center justify-center rounded-lg font-medium transition-colors',
  variants: {
    variant: {
      primary: 'bg-violet-600 text-white hover:bg-violet-700',
      secondary: 'bg-zinc-700 text-zinc-100 hover:bg-zinc-600',
      ghost: 'bg-transparent text-zinc-300 hover:bg-zinc-800'
    },
    size: {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg'
    }
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md'
  }
});
```

**Lucide Icons (Required)**:
- All icons MUST use `lucide-svelte` package
- No inline SVG icons or other icon libraries
- Import icons individually for tree-shaking:
```svelte
<script>
  import { Play, Pause, Volume2 } from 'lucide-svelte';
</script>

<Play size={20} />
```
- Use the `size` prop for icon sizing (Lucide standard)

**Rationale**: Standardizing on Tailwind CSS ensures consistent styling, tailwind-variants provides type-safe variant management, and Lucide icons offer a comprehensive, consistent icon set with optimal bundle size through tree-shaking.

### XI. Visual Audio Components

The studio interface MUST include rich visual feedback for audio manipulation:

**Timeline Visualizer (Required)**:
- Display a visual timeline showing the loop structure
- Render instrument notes/events on tracks with distinct colors
- Include a playhead indicator that moves with playback
- Support click-to-seek functionality
- Responsive across all screen sizes

**Audio Visualizer (Required)**:
- Implement Winamp-style audio visualization using p5.js (`p5-svelte`)
- Support multiple visualization styles (bars, wave, circular, particles)
- Colorful, animated visuals that react to audio playback
- Use simulated audio data when audio analyzer is not available
- Colors should align with the Tailwind palette (violet/teal theme)

**Visual Controls (Required)**:
- Provide Knob components for rotary controls (volume, filter, effects)
- Provide Slider components for linear controls (tempo, mix)
- Both Knob and Slider MUST support:
  - Touch/drag interaction
  - Mouse wheel adjustment
  - Keyboard accessibility (arrow keys)
  - Value display with custom formatting
  - Multiple color variants
- Controls MUST update Strudel parameters in real-time

**Dual Interface Modes**:
- **Code Mode**: Full Strudel code editor with syntax highlighting
- **Visual Mode**: Knob/slider DJ deck interface for non-coders
- Both modes MUST stay synchronized (bidirectional sync)
- Mode switching MUST NOT interrupt audio playback

**Rationale**: Visual feedback transforms the coding tool into an accessible music creation experience, enabling both developers and non-coders to interact with Strudel patterns intuitively.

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
   - Use `tailwind-variants` for variant styling
   - Use `lucide-svelte` for all icons
   - Create corresponding story in `src/stories/[category]/`
   - Develop and test in Storybook isolation
   - Verify responsive behavior at all breakpoints

2. **Route Implementation**:
   - Create route files in `src/routes/`
   - Use load functions for data fetching
   - Compose UI from library components

3. **Quality Gates**:
   - Run `pnpm biome:check` to verify linting and formatting
   - Run `pnpm check` for TypeScript validation
   - Visual verification in Storybook and browser
   - Test on mobile viewport sizes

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

**Version**: 1.3.0 | **Ratified**: 2024-12-20 | **Last Amended**: 2024-12-20
