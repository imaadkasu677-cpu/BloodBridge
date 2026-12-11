# BloodBridge — Deployment & Operations Guide

## 1. Project Overview

**BloodBridge** (*Connecting Donors. Saving Lives.*) is a Blood Bank Management System frontend built with React, TypeScript, Vite, and Tailwind CSS. It provides:

- A public **Landing Page** (`/`), **Login Page** (`/login`), and **Registration Page** (`/register`)
- Protected administration console routes (`/app/overview` and 12 relational entity modules)
- A custom **404 Not Found** page (`*`) and React **ErrorBoundary**
- Dual-mode data architecture: **Seed Data Mode** (`VITE_ENABLE_SEED_DATA=true`) for offline/demo usage and **Live REST API Mode** (`VITE_ENABLE_SEED_DATA=false`) for future backend integration

---

## 2. Technology Stack & Detected Versions

| Layer | Package / Tool | Version |
| :--- | :--- | :--- |
| UI Library | `react`, `react-dom` | `^19.3.1` |
| Routing | `react-router-dom` | `^7.18.7` |
| Language | `typescript` | `~7.0.2` |
| Bundler | `vite` + `@vitejs/plugin-react` | `^8.4.0` / `^6.3.0` |
| Styling | `tailwindcss` + `@tailwindcss/vite` | `^4.3.5` |
| Animations | `framer-motion`, `gsap` | `^15.0.1` / `^3.15.1` |
| Icons | `lucide-react` | `^1.88.0` |
| Linter | `oxlint` | `^1.94.0` |
| Testing | `vitest`, `@testing-library/react`, `jsdom` | `^5.1.2` / `^16.3.3` / `^31.0.1` |
| Package Manager | `npm` (`package-lock.json` lockfileVersion 3) | Tested on `npm 11.21.3` |

---

## 3. System Requirements

- **Node.js:** `v20.19+`, `v22+`, or `v24+` (tested on `v26.14.0`; Vercel supports Node 20/22/24)
- **npm:** `v10+` (tested on `v11.21.3`)
- **Git:** `v2.30+`
- **Accounts (for deployment):** GitHub account and Vercel account

---

## 4. Project Folder Structure

```text
redline-emergency-blood-bank/
├── public/
│   └── favicon.svg                 # Custom BloodBridge drop & bridge icon
├── src/
│   ├── components/
│   │   ├── layout/AppShell.tsx     # Responsive sidebar, staggered mobile drawer, header
│   │   ├── ui/                     # Badge, BentoGrid, BlinkingDots, CardSpread, DataTable, HumanCirculationCard, MaskedHeading, Modal, MotionPrimitives, RotatingCards, ShaderCard, SpotlightCard, StaggeredMenu, VaporType
│   │   ├── BloodBridgeLogo.tsx     # Custom SVG BloodBridge logo & tagline lockup
│   │   ├── EntityDetailDrawer.tsx  # Foreign-key relationship inspector
│   │   ├── EntityFormModal.tsx     # Schema-validated create/edit forms
│   │   ├── ErrorBoundary.tsx       # Crash recovery boundary
│   │   ├── ModuleShowcaseGrid.tsx  # 12-module interactive showcase grid
│   │   ├── ProtectedRoute.tsx      # Session auth route guard
│   │   └── SchemaAuditModal.tsx    # SQL schema audit notes modal
│   ├── config/
│   │   ├── api.ts                  # Centralized API endpoints & timeout config
│   │   ├── env.ts                  # Validated VITE_* environment variables
│   │   └── seed.ts                 # Seed mode toggle & demo account definitions
│   ├── context/
│   │   ├── AuthContext.tsx         # Auth session, expiry & 401 state management
│   │   └── authContextStore.ts     # React AuthContext definition & types
│   ├── data/
│   │   ├── capabilityCards.ts      # Capability cards for 3D RotatingCards ring
│   │   ├── mockDatabase.ts         # MySQL seed records (Mode A only)
│   │   └── schemaAudit.ts          # Documented SQL schema findings
│   ├── hooks/
│   │   └── useAuth.ts              # Auth context consumer hook
│   ├── pages/
│   │   ├── ConsoleWorkspace.tsx    # Protected workspace & section router
│   │   ├── DashboardOverview.tsx   # KPIs, blood group matrix, bank stock
│   │   ├── EntitySectionPage.tsx   # Generic 12-entity CRUD & filter view
│   │   ├── LandingPage.tsx         # Public landing page (/)
│   │   ├── LoginPage.tsx           # Authentication page (/login)
│   │   ├── NotFoundPage.tsx        # Custom 404 page (*)
│   │   └── RegisterPage.tsx        # Operator registration page (/register)
│   ├── services/
│   │   ├── apiClient.ts            # Fetch wrapper (timeouts, auth, JSON/FormData, CORS)
│   │   ├── authService.ts          # Login, register, logout, token & expiry management
│   │   ├── bloodBankService.ts     # Unified service switching Seed vs Live API
│   │   └── mockBloodBankService.ts # Isolated localStorage CRUD adapter (Mode A)
│   ├── test/                       # Vitest unit & integration test suites
│   ├── types/schema.ts             # TypeScript models matching MySQL tables
│   ├── utils/
│   │   ├── emptyDatabase.ts        # Strictly empty database helper (Mode B)
│   │   └── validation.ts           # SQL-aligned field & FK validation
│   ├── App.tsx                     # Root router, Suspense & providers
│   ├── index.css                   # Tailwind v4 entry & focus styles
│   └── main.tsx                    # React root mount
├── .env.example                    # Safe environment variable template
├── .gitignore                      # Ignores node_modules, dist, .env*
├── .oxlintrc.json                  # Oxlint configuration
├── API_PLAN.md                     # REST contract for backend implementation
├── deployment.md                   # This deployment guide
├── index.html                      # HTML entry with metadata & font links
├── package.json
├── package-lock.json
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vercel.json                     # SPA rewrites & HTTP security headers
├── vite.config.ts                  # Vite + Tailwind + Rolldown chunk splitting
└── vitest.config.ts                # Vitest jsdom test runner config
```

---

## 5. Installation Instructions

```bash
git clone <your-github-repo-url>
cd redline-emergency-blood-bank
npm install
```

---

## 6. Local Development Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the local URL shown in the terminal (default: `http://localhost:5173`).
4. Sign in on `/login` using one of the Seed Mode demo accounts shown on the login screen (`admin@bloodbridge.org` / `BloodBridge@2026`) when `VITE_ENABLE_SEED_DATA=true`.

---

## 7. Environment Variables Explanation

| Variable | Example | Description |
| :--- | :--- | :--- |
| `VITE_APP_NAME` | `BloodBridge` | Application display name |
| `VITE_ENABLE_SEED_DATA` | `true` or `false` | Enables (`true`) or disables (`false`) local MySQL seed data & demo auth |
| `VITE_API_BASE_URL` | `https://api.example.com/api` | Base REST API URL used when `VITE_ENABLE_SEED_DATA=false` |
| `VITE_API_TIMEOUT_MS` | `15000` | Request timeout in milliseconds before aborting (`AbortController`) |

> **Security Rule:** Every `VITE_*` variable is embedded into the browser bundle at build time. **Never** store database passwords, private API keys, or JWT secrets in `.env` variables prefixed with `VITE_`.

---

## 8. Seed Data Enable / Disable Instructions

### Mode A: Seed Data Enabled (No Backend Required)
Set in `.env` (or Vercel Environment Variables):
```env
VITE_ENABLE_SEED_DATA=true
```
- Loads the sample MySQL dataset from `src/data/mockDatabase.ts` via `mockBloodBankService.ts`.
- Persists local edits in browser `localStorage` (`bbms_mock_mysql_seed_v1`) with a **Reset Seed** button in the header.
- Enables demo login credentials on `/login`.

### Mode B: Seed Data Disabled (Real Backend API)
Set in `.env` (or Vercel Environment Variables):
```env
VITE_ENABLE_SEED_DATA=false
VITE_API_BASE_URL=https://your-backend-domain.com/api
```
- Completely disables `mockBloodBankService` and demo login accounts.
- Initial state starts strictly empty (`createEmptyDatabase()`). No fake records ever appear.
- Empty database responses render empty-state panels; backend/CORS errors render retryable error banners.
- Remember to **rebuild / redeploy** after changing `VITE_*` variables because Vite inlines them during `npm run build`.

---

## 9. API Backend Configuration

All REST endpoints are defined in one file: `src/config/api.ts` (`API_ENDPOINTS`).

- HTTP calls pass through `src/services/apiClient.ts`, which handles:
  - `Authorization: Bearer <token>` header injection from `authService`
  - JSON and `multipart/form-data` (`apiClient.upload`) requests
  - Timeouts via `AbortController`
  - Central `401 Unauthorized` session expiration handling
  - Friendly CORS / network failure messages
- See `API_PLAN.md` for the full list of expected REST routes (`/auth/login`, `/donors`, `/hospitals`, `/recipients`, `/blood-banks`, `/blood-stock`, `/donations`, `/blood-requests`, `/transactions`, `/doctors`, `/staff`, `/blood-tests`, `/appointments`) and error envelope format.

---

## 10. Production Build Instructions

Run quality checks and build the production bundle locally before pushing:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

To preview the compiled `dist/` output locally:

```bash
npm run preview
```

---

## 11. Vercel Account Setup

1. Go to [https://vercel.com/signup](https://vercel.com/signup).
2. Choose **Continue with GitHub** so Vercel can access your repositories and trigger automatic deployments.

---

## 12. GitHub Repository Setup

1. Sign in to [https://github.com](https://github.com) and click **New repository** (`+` -> **New repository**).
2. Name the repository (e.g., `redline-emergency-blood-bank`).
3. Leave **Initialize this repository with a README / .gitignore** unchecked (since `.gitignore` and `README.md` already exist locally).
4. Click **Create repository** and copy the repository HTTPS or SSH URL.

---

## 13. Pushing the Project to GitHub

Verify `.env` is **not** staged (only `.env.example` should be committed):

```bash
git status
git add .
git commit -m "Prepare Redline Emergency frontend for Vercel deployment"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

---

## 14. Connecting GitHub with Vercel

1. Log in to your Vercel Dashboard and click **Add New... -> Project**.
2. Click **Import** next to your `redline-emergency-blood-bank` GitHub repository.
3. Authorize Vercel for the repository if prompted.

---

## 15. Configuring Vercel Project Settings

Vercel automatically detects Vite. Confirm these settings in the **Configure Project** screen:

- **Framework Preset:** `Vite`
- **Root Directory:** `./` (default)
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

`vercel.json` is already included in the repository root to handle SPA client-side routing rewrites (`/(.*) -> /index.html`) and HTTP security headers.

---

## 16. Configuring Production Environment Variables

In the Vercel **Environment Variables** section (before clicking Deploy, or later under **Project Settings -> Environment Variables**):

- For initial demo deployment (no backend yet):
  - `VITE_ENABLE_SEED_DATA` = `true`
  - `VITE_APP_NAME` = `BloodBridge`
- For live backend deployment:
  - `VITE_ENABLE_SEED_DATA` = `false`
  - `VITE_API_BASE_URL` = `https://your-production-api.com/api`
  - `VITE_API_TIMEOUT_MS` = `15000`

Select **Production**, **Preview**, and **Development** checkboxes as appropriate.

---

## 17. Deploying the Project

1. Click **Deploy** in Vercel.
2. Wait for the build logs (`npm install` -> `tsc -b && vite build`) to finish.
3. Once complete, Vercel provides a live `https://<project>.vercel.app` production URL.

---

## 18. Testing the Deployed Application

After deployment completes, verify on the live `.vercel.app` URL:

1. Open `/` — verify the Landing Page loads cleanly with no console errors.
2. Open `/login` — verify validation and login flow.
3. Open `/app/overview` while signed out — verify redirect to `/login`.
4. Sign in and visit `/app/donors`, `/app/blood-stock`, `/app/requests`, and `/app/appointments`.
5. Refresh the browser (`F5` / `Ctrl+R`) directly on `/app/blood-stock` — verify `vercel.json` rewrite prevents a Vercel `404` and loads Blood Inventory.
6. Visit `/non-existent-route` — verify the custom BloodBridge `404` page renders.
7. Test on mobile viewport (browser DevTools device mode) to confirm drawer navigation and responsive cards.

---

## 19. Custom Domain Configuration

1. In Vercel, open your project -> **Settings -> Domains**.
2. Enter your domain (e.g., `app.redline-bloodbank.org`) and click **Add**.
3. Add the DNS `A` record (`76.76.21.21` for apex domains) or `CNAME` record (`cname.vercel-dns.com` for subdomains) shown by Vercel at your domain registrar.
4. Wait for DNS propagation; Vercel provisions the TLS/SSL certificate automatically.

---

## 20. Troubleshooting Common Deployment Errors

| Symptom | Likely Cause | Fix |
| :--- | :--- | :--- |
| Refreshing `/app/donors` returns Vercel `404: NOT_FOUND` | Missing SPA rewrite rules | Ensure `vercel.json` is committed at the project root with `"rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]` |
| Environment variable changes don't take effect | Vite embeds `VITE_*` at build time | Trigger a **Redeploy** in Vercel after editing Environment Variables |
| Login / API fails with CORS error in Live Mode | Backend lacks `Access-Control-Allow-Origin` for your `.vercel.app` domain | Add your Vercel frontend origin to your backend CORS allowlist and allow `Authorization` + `Content-Type` headers |
| Blank records & error banner in Live Mode | `VITE_ENABLE_SEED_DATA=false` with missing or offline `VITE_API_BASE_URL` | Set `VITE_API_BASE_URL` in Vercel or switch `VITE_ENABLE_SEED_DATA=true` for demo mode |
| TypeScript / Rollup build failure on Vercel | Case-sensitive filename mismatch on Linux vs Windows | Ensure import paths match exact file casing and run `npm run build` locally before pushing |

---

## 21. How to Update the Project After Deployment

Every push to your connected GitHub `main` branch triggers an automatic Vercel production deployment, and every push to a feature branch creates an isolated **Preview Deployment** URL:

```bash
git checkout -b feature/my-update
# make changes, then test locally:
npm run lint && npm run typecheck && npm test && npm run build
git add .
git commit -m "Describe your frontend change"
git push origin feature/my-update   # Creates Vercel Preview URL
```

Once verified, merge into `main`:

```bash
git checkout main
git merge feature/my-update
git push origin main                # Automatically deploys to Production
```

---

## 22. How to Redeploy New Changes

- **Automatic:** Pushing a commit to `main` automatically starts a new Vercel build.
- **Manual:** In the Vercel Dashboard -> **Deployments**, click the `...` menu on any deployment and choose **Redeploy** (useful after updating Environment Variables without code changes).

---

## 23. How to Configure a Future Backend

1. Deploy your backend API implementing the endpoints in `API_PLAN.md` (plus `/auth/login`, `/auth/register`, `/auth/logout`, `/auth/me`, and `/auth/refresh` matching `src/services/authService.ts` and `src/config/api.ts`).
2. Configure CORS on your backend to allow your Vercel domain (`https://<your-app>.vercel.app`) and custom domain.
3. In Vercel **Project Settings -> Environment Variables**, set:
   - `VITE_ENABLE_SEED_DATA=false`
   - `VITE_API_BASE_URL=https://your-backend-api.com/api`
4. If any backend route paths differ from `API_PLAN.md`, update only `src/config/api.ts` — no UI components need changes.
5. Redeploy the Vercel project.

---

## 24. Rollback Instructions

1. Open your project in the **Vercel Dashboard -> Deployments**.
2. Locate the last known healthy Production deployment.
3. Click the `...` menu -> **Instant Rollback** (or **Promote to Production**).
4. Vercel immediately routes production traffic back to that immutable deployment build.

---

## 25. Production Maintenance Checklist

- [ ] Run `npm audit` periodically and patch vulnerable packages.
- [ ] Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` before merging to `main`.
- [ ] Verify `.env` and secret files remain excluded by `.gitignore`.
- [ ] Confirm `VITE_ENABLE_SEED_DATA=false` is set in Production once the live backend is connected.
- [ ] Monitor browser console and backend API latency/401 logs after each release.
- [ ] Keep backend CORS origins synchronized with custom domains and Vercel preview URLs.
