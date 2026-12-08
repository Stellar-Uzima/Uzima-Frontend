# Stellar Uzima Frontend

Stellar Uzima is a healthcare and community platform concept for connecting people with practitioners, health knowledge, activities, and Stellar-based rewards. This repository contains the responsive web frontend and a small set of local Next.js API routes.

> **Integration status:** wallet connection uses the Freighter browser extension, but this repository does not currently configure Uzima-Backend or Uzima-Contracts. Reward balances, task catalogs, healer data, and several other screens use local or mock data. Connecting a wallet here does not send XLM or call a Stellar contract.

## Features

- Practitioner directory, profiles, and consultation request UI
- Health task discovery, contribution forms, and offline task queue
- Community, knowledge, dashboard, profile, and admin interfaces
- Freighter wallet connection and local wallet-session persistence
- Progressive Web App install and offline support
- Accessible component primitives and responsive layouts

## Technology

- Next.js 16 App Router, React 19, and TypeScript
- Tailwind CSS, Radix UI, and Lucide icons
- Zod and React Hook Form for form validation
- Freighter API for browser-wallet access
- Vitest, Testing Library, ESLint, and TypeScript for quality checks

## Architecture and folders

```text
app/                 App Router pages, layouts, and local API routes
components/          Shared sections, feature components, and UI primitives
context/             React contexts
hooks/               Client-side hooks (wallet, offline, notifications, etc.)
lib/                 Utilities, mock content, and server-side local data stores
lib/server/data/     JSON-backed development stores for admin and wallet data
providers/           App-level providers
public/              Static assets, PWA manifest, and generated service worker files
tests/               Unit and component tests
vendor/              Local compatibility package for react-virtual
worker/              Custom service-worker source
docs/                Project report and contributor issue drafts
```

### Request and data flow

Pages and components live under `app/` and `components/`. Browser interactions call local route handlers under `app/api/`; current admin and wallet routes use JSON files under `data/` for development persistence. Mock data under `lib/mock/` supplies several feature screens.

This is not yet a production data architecture: JSON files are not durable storage for serverless deployments, and no backend API client or contract client is configured.

## Requirements and setup

- Node.js 22 or newer
- npm 11 (the committed `package-lock.json` is the canonical install lockfile)

```bash
git clone https://github.com/Stellar-Uzima/Uzima-Frontend.git
cd Uzima-Frontend
npm ci
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `npm install` may also be used locally; use `npm ci` in CI for a lockfile-exact install.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | No | Base URL used when building referral links; defaults to the production site URL. |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | No | Public VAPID key read by the push-notification hook. A matching server endpoint is not present yet. |
| `ADMIN_ACCESS_TOKEN` | For admin sign-in | Server-only access token; use a random value of at least 32 characters. |
| `ADMIN_SESSION_SECRET` | For admin sign-in | Server-only HMAC signing secret; use a separate random value of at least 32 characters. |

Generate admin secrets with `openssl rand -base64 32`. Never add `.env.local` or production credentials to Git. Admin routes fail closed unless both admin secrets are configured.

## Commands

```bash
npm run dev          # Start the development server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript without emitting files
npm test             # Run unit and component tests
npm run build        # Create a production build
npm start            # Serve the production build
npm audit            # Check dependency advisories
```

## Uzima-Backend and Uzima-Contracts

The frontend currently has local routes for wallet-session persistence and admin demo data; they are not a client for the separate Uzima-Backend. No backend URL, API schema, authentication exchange, contract address, Soroban SDK, or reward-disbursement flow is configured in this repository.

The Freighter integration requests wallet access and displays the returned public address. It does not sign a payment, submit a transaction, verify a reward on-chain, or interact with Uzima-Contracts. Before production rewards are enabled:

1. Agree on authenticated backend endpoints and response schemas with Uzima-Backend.
2. Replace mock and filesystem-backed data with a typed backend client.
3. Confirm contract network, contract ID, asset configuration, authorization, and transaction lifecycle with Uzima-Contracts.
4. Implement and test a user-confirmed transaction flow; never put signing secrets in this frontend.

Sign-in, account creation, password reset, and task submission currently report that their backend integration is unavailable; they do not create accounts, authenticate users, submit tasks, or award rewards. The dashboard metrics are sample data.

## Screenshots

These are current PWA preview assets and can be replaced with current product screenshots:

| Desktop | Mobile |
| --- | --- |
| ![Desktop preview](./public/screenshot-desktop.svg) | ![Mobile preview](./public/screenshot-mobile.svg) |

## Contributing

Read [CONTRIBUTING.md](./CONTRIBUTING.md) for setup, folder ownership, coding conventions, accessibility, and pull request expectations. Draft contributor work is listed in [docs/ISSUES.md](./docs/ISSUES.md). The project follows the [Code of Conduct](./CODE_OF_CONDUCT.md).
