# Copilot / AI Agent Instructions for AniLink

This file gives focused, actionable guidance for AI coding agents working in this monorepo.

Project overview
- Monorepo (Turborepo + pnpm). Top-level apps: `apps/api` (Fastify REST), `apps/web` (Next.js), `apps/mobile` (Expo). Shared code lives in `packages/shared`.
- Primary patterns: strict TypeScript, Zod schemas in `@anilink/shared` for runtime validation, workspace:* for internal deps.

Useful commands
- Start everything in dev: `pnpm dev` (runs `turbo run dev`).
- Start specific app: `pnpm dev --filter @anilink/api` or `--filter @anilink/web` or `--filter @anilink/mobile`.
- Build all: `pnpm build` (`turbo run build`).
- Lint / typecheck / tests: `pnpm lint`, `pnpm typecheck`, `pnpm test`.

Where to look first
- Backend API: `apps/api` — routes are under `apps/api/src/routes` (e.g. [apps/api/src/routes/animals.ts](apps/api/src/routes/animals.ts#L1)), Prisma schema in `apps/api/prisma/schema.prisma`, generated client in `apps/api/src/generated/prisma/client.ts`.
- Frontend (web): `apps/web/src` — Next.js app routes under `apps/web/src/app`, components under `apps/web/src/components`.
- Mobile: `apps/mobile/app` — Expo Router structure mirrors web patterns.
- Shared types/schemas: `packages/shared/src` (Zod schemas and TS types) — prefer reusing these for validation and typing.

Code conventions to follow (discoverable)
- Use Zod schemas from `@anilink/shared` for request/response validation in the API. Look for schema exports in `packages/shared/src/schemas`.
- API endpoints follow RESTful patterns and return a consistent ApiResponse type — copy shaping from existing routes.
- Tests: Vitest for API and `packages/shared`, Jest for `apps/web` and `apps/mobile` (see package-specific configs).
- ESLint uses flat config. Keep formatting consistent; project expects TypeScript strict mode.

Integration & cross-component notes
- Shared schemas are the integration surface: changes to `packages/shared` can require updates across `apps/api`, `apps/web`, and `apps/mobile`.
- When modifying Prisma models (`apps/api/prisma/schema.prisma`), run generation steps and update usages of the generated client at `apps/api/src/generated/prisma`.

Testing & debugging pointers
- Run targeted tests with Turborepo filters: `pnpm test --filter @anilink/api`.
- API dev server default port: 3001; Next.js runs on 3000. Use logs from Fastify and the generated Prisma client for DB issues.

What not to change without review
- Do not change shared schema shapes in `packages/shared` without coordinating the consumer apps.
- Avoid altering `turbo.json` or workspace package names without updating filters and build scripts.

Examples of quick tasks
- Add new API route: create file in `apps/api/src/routes`, use existing route files as templates, import Zod schemas from `@anilink/shared`, and add tests under `apps/api/src/__tests__`.
- Add shared type: add `.ts` or Zod schema to `packages/shared/src`, export it from the package entry, then update consumers to use `workspace:*` dependency.

If uncertain
- Inspect `CLAUDE.md` and root `README.md` for higher-level rules and preferred commands.
- If a change touches multiple packages, run `pnpm build` and `pnpm test` locally (or filtered via `--filter`) before proposing the change.

Contact/feedback
- After applying changes, ask the reviewer to run `pnpm dev --filter <package>` and tests for quick verification.

---
This file was generated/updated to help AI contributors be productive quickly. If anything here is incomplete or ambiguous, please tell me what to clarify or add.
