# Contributing

Thanks for helping improve Stellar Uzima. Contributions should preserve existing user-facing features and be clear about whether behavior is backed by a real service or sample data.

## Getting started

1. Fork and clone this repository.
2. Use Node.js 22+ and run `npm ci`.
3. Copy `.env.example` to `.env.local`. Admin credentials are optional for ordinary frontend work.
4. Run `npm run dev` and open `http://localhost:3000`.
5. Choose a focused issue or describe the problem you plan to address before starting a large change.

## Folder guide

- `app/`: App Router pages, layouts, and API route handlers
- `components/`: reusable UI and feature-specific components
- `context/`, `providers/`: shared React state and provider setup
- `hooks/`: client hooks and browser integrations
- `lib/`: domain utilities, mock data, and server-only data access
- `lib/server/`: server code; do not import it into client components
- `public/`, `worker/`: static assets and PWA worker source
- `tests/`: focused Vitest unit and component tests
- `docs/`: contributor-facing project material

## Coding conventions

- Follow the nearby TypeScript, React, Tailwind, and naming patterns.
- Keep server-only secrets and Node APIs out of client components. Public `NEXT_PUBLIC_*` values are shipped to browsers.
- Validate API input at the route boundary and return an appropriate non-success status for invalid or failed operations.
- Keep loading, empty, success, and error states explicit for asynchronous UI.
- Use semantic HTML, accessible names, keyboard-operable controls, visible focus, and mobile-first layouts.
- Avoid `any`; use the smallest accurate type. Prefer existing shared components and helpers over duplicates.
- Do not describe mock or local data as live, verified, or on-chain.
- Add a focused test for new behavior or a regression, and update directly related docs.

## Checks

Before opening a pull request, run:

```bash
npm run lint
npm run type-check
npm test
npm run build
```

## Pull requests and commits

- Keep changes cohesive and explain the user-visible result and relevant limitations.
- Link related issues, include screenshots for visible UI changes, and list checks run.
- Do not commit generated secrets, `.env.local`, build output, or dependency archives unless explicitly required.
- Use descriptive commit subjects (for example `fix: persist task form submissions` or `docs: clarify Stellar integration status`).

## Reporting issues

Use the bug report or feature request templates. Include reproduction steps, expected and actual behavior, affected route/device, and relevant logs without exposing personal health information, access tokens, or wallet secrets.
