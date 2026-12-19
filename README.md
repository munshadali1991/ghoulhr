# peopleAIQ (`ghoulhr`) Frontend

Multi-tenant HRMS React single-page application (`APP_NAME = 'peopleAIQ'` in [src/app/config/appConfig.js](src/app/config/appConfig.js)).

## Tech Stack

| Layer | Packages |
| --- | --- |
| Runtime & UI | `react` (`^19.2.0`), `react-dom` (`^19.2.0`) |
| Build & Dev Server | `vite` (`^7.2.4`), `@vitejs/plugin-react` (`^5.1.1`) |
| Routing | `react-router-dom` (`^7.13.1`) |
| Design System | `@mui/material` (`^7.3.4`), `@mui/icons-material` (`^7.3.4`), `@mui/x-date-pickers` (`^9.2.0`), `@emotion/react` (`^11.14.0`), `@emotion/styled` (`^11.14.1`) |
| Server State | `@tanstack/react-query` (`^5.99.2`) |
| Forms & Validation | `react-hook-form` (`^7.73.1`), `@hookform/resolvers` (`^5.2.2`), `zod` (`^4.4.3`) |
| Dates, Charts & Files | `dayjs` (`^1.11.20`), `recharts` (`^3.8.1`), `xlsx` (`^0.18.5`), `pdfjs-dist` (`^6.4.299`), `docx-preview` (`^0.4.1`) |
| Testing | `vitest` (`^3.2.6`), `@testing-library/react` (`^16.3.2`), `@testing-library/jest-dom` (`^6.9.1`), `@testing-library/user-event` (`^14.6.1`), `jsdom` (`^29.1.1`) |
| Linting | `eslint` (`^9.39.1`), `eslint-plugin-import`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` |

## Prerequisites

- **Package manager**: `npm` (lockfile: `package-lock.json`).
- **Node.js**: TODO: verify required minimum version (no `engines` field in `package.json` or `.nvmrc`).
- **Backend API**: Running `ghoulhr` backend server (defaults locally to `http://localhost:8080` and `http://<subdomain>.localhost:8080`).

## Setup & Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional local overrides: place `VITE_*` variables in `.env.local`. (`.gitignore` ignores `.env`, `.env.*`, and `*.local`, though `.env` currently remains tracked in Git's index until untracked with `git rm --cached .env`.)
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```
   - Dev server listens on port `5173` (`host: true`) with `allowedHosts` configured for `localhost`, `*.localhost`, `peopleaiq.com`, and `*.peopleaiq.com` (`vite.config.js`).
   - Tenant login: `http://localhost:5173/` or `http://localhost:5173/login` (or `http://<subdomain>.localhost:5173/`).
   - Super Admin login: `http://localhost:5173/admin-cp`.

## Scripts (`package.json`)

| Script | Command | Notes |
| --- | --- | --- |
| `npm run dev` | `vite` | Starts dev server on port `5173` |
| `npm run build` | `node --max-old-space-size=2048 ./node_modules/vite/bin/vite.js build` | Production build (`base: '/'`) with 2 GB Node heap |
| `npm run build:staging` | `node --max-old-space-size=2048 ./node_modules/vite/bin/vite.js build --mode staging` | Staging build (`base: '/staging/'`) |
| `npm run build:production` | `node --max-old-space-size=2048 ./node_modules/vite/bin/vite.js build --mode production` | Production mode build (`base: '/'`) |
| `npm run preview` | `vite preview` | Previews the built `dist/` bundle |
| `npm run lint` | `eslint .` | Runs ESLint across the repo (currently fails with pre-existing errors/warnings) |
| `npm run test` | `vitest run` | Runs Vitest once (`src/**/*.test.js(x)`) |
| `npm run test:watch` | `vitest` | Runs Vitest in watch mode |

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Explicit API origin on `localhost`/`127.0.0.1` (falls back to `http://localhost:8080`) and override on deployed non-localhost hosts (`src/app/config/appConfig.js`). Ignored on `*.localhost`, which always uses `http://<subdomain>.localhost:8080`. |
| `VITE_API_PATH` | Overrides API path suffix on deployed hosts when `import.meta.env.MODE` is `'staging'` (default `/staging/api/v1`) or `'production'` (default `/api/v1`). |
| `VITE_APP_BASE_PATH` | Overrides the staging app base path (default `/staging` when staging runtime is detected) for tenant subdomain redirects and password-change redirects (`src/shared/utils/tenant.js`). |
| `VITE_APP_PUBLIC_DOMAIN` | Public apex domain used to format tenant host labels via `getPublicAppDomain()` / `formatTenantHostname()` in `src/app/config/appConfig.js` (defaults to `peopleaiq.com`). |
| `VITE_BOOTSTRAP_ADMIN_KEY` | Value sent in the `x-bootstrap-admin-key` header for `POST /auth/superadmin/bootstrap` (`src/features/auth/api/authApi.js`). |
| `VITE_ESS_QA_MOCKS` | Set to `'true'` to return client-side QA mock data for selected ESS leave/attendance reads (`src/features/employee-portal/mocks/essQaMocks.js`). |
| `VITE_ESS_QA_MOCK_SCENARIO` | Selects the ESS QA mock dataset when `VITE_ESS_QA_MOCKS=true`: `stress` (default), `empty`, or `leap`. |

## Documentation Index

- [FRONTEND.md](FRONTEND.md) — Concise engineering handbook & quick reference
- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) — Repository folder layout
- [ARCHITECTURE.md](ARCHITECTURE.md) — Routing, state, HTTP, auth/RBAC, and error handling
- [CONTRIBUTING.md](CONTRIBUTING.md) — Code conventions, ESLint boundaries, and wiring new routes
- [docs/MODULES.md](docs/MODULES.md) — HRMS module inventory and live status
- [docs/SCREENS.md](docs/SCREENS.md) — Screen-by-screen routes, permissions, and API endpoints
- [docs/FLOWS.md](docs/FLOWS.md) — End-to-end user flows with Mermaid diagrams
- [docs/STYLE_GUIDE.md](docs/STYLE_GUIDE.md) — Design tokens, theme setup, and shared UI primitives
