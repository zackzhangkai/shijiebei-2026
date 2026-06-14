# Repository Guidelines

## Project Structure & Module Organization

This is a Next.js 15 App Router project for a FIFA World Cup 2026 tracker. Route pages live in `app/` (`/`, `/groups`, `/schedule`, `/third-place`, `/knockout`, `/match`). UI is organized by feature in `components/`, and React data hooks live in `hooks/`. Pure domain logic belongs in `lib/` and should not depend on React. Shared TypeScript models are in `types/`. Mock data and providers are in `data/`, constants are in `config/`, Cloudflare-style API functions are in `functions/api/`, and architecture notes are in `docs/`.

## Build, Test, and Development Commands

Use Node.js 18 or newer.

```bash
npm install      # install dependencies from package-lock.json
npm run dev      # start local Next.js development server
npm run build    # create the production build/static export
npm run start    # serve the built Next.js app
npm run lint     # run Next linting, when supported by the installed Next version
npm run deploy   # build and deploy ./out to Cloudflare Pages with Wrangler
```

When running shell commands as an agent in this repo, prefix commands with `rtk`, for example `rtk npm run build`.

## Coding Style & Naming Conventions

Write TypeScript with `strict` mode in mind. Prefer exported types from `types/` for cross-module contracts. Components use PascalCase filenames, such as `MatchCard.tsx`; hooks use camelCase with a `use` prefix, such as `useLiveMatches.ts`; helpers use descriptive camelCase, such as `calculateGroupStandings.ts`. Use the `@/*` path alias for root-relative imports. Keep UI focused on rendering and delegate scoring, ranking, and formatting rules to `lib/`.

## Testing Guidelines

No dedicated test runner is currently configured. For now, validate changes with `npm run build` and, where relevant, `npm run lint`. When adding tests, prefer colocated `*.test.ts` files for logic in `lib/` and focused component tests for user-facing workflows. Prioritize standings calculations, third-place ranking, match time formatting, and data-provider behavior.

## Commit & Pull Request Guidelines

Existing commits use short, imperative summaries, for example `Connect live match data from Baidu Sports API.` Keep commits focused and describe the user-visible or architectural change. Pull requests should include a concise summary, verification commands, linked issue or task context, and screenshots for visual changes.

## Security & Configuration Tips

Do not commit API keys, Wrangler credentials, or live data-provider secrets. Keep mock data deterministic in `data/mock/`. If adding a real provider, isolate credentials in environment variables and preserve the existing provider interface so UI and hooks remain data-source agnostic.
