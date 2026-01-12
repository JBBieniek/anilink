# AniLink - Project Rules

## Project Structure

```
anilink/
├── apps/
│   ├── api/          # Fastify REST API (port 3001)
│   ├── mobile/       # Expo React Native app
│   └── web/          # Next.js admin panel (port 3000)
├── packages/
│   └── shared/       # Shared TypeScript types & Zod schemas
├── turbo.json        # Turborepo configuration
├── pnpm-workspace.yaml
└── package.json
```

## Commands

```bash
# Development
pnpm dev              # Start all apps (web, mobile, api) in dev mode
pnpm dev --filter @anilink/api   # Start only API
pnpm dev --filter @anilink/web   # Start only web
pnpm dev --filter @anilink/mobile # Start only mobile

# Build
pnpm build            # Build all packages and apps
pnpm build --filter @anilink/shared # Build only shared package

# Quality
pnpm lint             # Lint all packages
pnpm typecheck        # Type-check all packages
pnpm test             # Run all tests

# Utility
pnpm clean            # Clean all build outputs and node_modules
```

## Development Ports

- **Web (Next.js)**: http://localhost:3000
- **API (Fastify)**: http://localhost:3001
- **Mobile (Expo)**: Expo DevTools

## Standards

### TypeScript
- Strict mode enabled in all packages
- Use `@anilink/shared` for shared types and schemas
- Prefer Zod schemas for runtime validation

### Code Style
- ESLint 9 with flat config
- Prettier for formatting (configure as needed)
- Use meaningful variable and function names

### Package Dependencies
- Use `workspace:*` for internal packages
- Keep dependencies up to date
- Avoid duplicating dependencies across packages

### API Development
- Use Zod schemas from `@anilink/shared` for request/response validation
- RESTful conventions for endpoints
- Return consistent response format (see `ApiResponse` type)

### Mobile Development
- Use Expo Router for navigation
- Follow React Native best practices
- Share business logic with web when possible

### Testing
- Write tests for critical business logic
- Use Vitest for API and shared packages
- Use Jest for web and mobile apps

## Git Workflow

- Conventional commits preferred
- Run `pnpm lint && pnpm typecheck` before committing
- Keep commits focused and atomic

## Adding New Packages

1. Create directory under `apps/` or `packages/`
2. Add `package.json` with `name: "@anilink/package-name"`
3. Add necessary scripts (dev, build, lint, typecheck, test)
4. Update `turbo.json` if custom task configuration needed
