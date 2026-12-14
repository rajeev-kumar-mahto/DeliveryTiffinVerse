# Admin Starter — Bootstrap

> A production-ready admin dashboard starter: **Bootstrap 5.3 + Tabler**,
> **React 19 + TypeScript + Vite**, with role-based access, nine login
> layouts, a built-in mock API, and a one-file switch to a real backend.

## Author

**Sarfaraj Ansari** — [GitHub](https://github.com/srfzz) ·
[LinkedIn](https://www.linkedin.com/in/sarfaraj-ansari-a68aa1179/)

## What it is

Admin Starter is a reusable starting point for building admin panels — not a
demo and not a toy. It ships with real, working modules (users, products,
email, messages, files, broadcast, reports, roles, audit log, sessions,
notifications, API keys, webhooks) instead of placeholder pages, and it runs
**with no backend**: leave `VITE_API_URL` empty and the built-in mock API
answers every request, storing its data in the browser. When your backend is
ready, set one variable and the same pages talk to your API — see
[docs/CONNECT-REAL-API.md](docs/CONNECT-REAL-API.md).

Everything is configured in one place (`src/config/app.ts`): app name,
tagline, logo, primary colour, sidebar menu, feature flags and the auth
layout. Theme values (22 palettes, 8 fonts, densities) live in
`src/lib/theme.ts`. No page hardcodes the app name, a colour or a menu item.

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | Bootstrap 5.3 + Tabler 1.7.4 (`@tabler/core`), Lucide + Tabler icons |
| App | React 19.3, TypeScript 5.9, Vite 8.3, React Router 7 |
| Data | TanStack Query 5, TanStack Table 8, TanStack Virtual 3, axios 1.12 |
| Forms | React Hook Form 7 + Zod 4 |
| Charts | ApexCharts 4 |
| State | Zustand 5 (auth, UI/theme, branding, preferences) |
| i18n | i18next + react-i18next (English + Hindi) |
| Extras | FullCalendar 7, Leaflet, Tiptap 3, framer-motion 14, date-fns 4 |
| Tests | Vitest 5 + Testing Library, Playwright-core smoke e2e |
| PWA | vite-plugin-pwa 2 (installable, offline page) |

## Features

**Auth & access**

- Nine login layouts — `card`, `simple`, `split`, `cover`, `social`,
  `image`, `illustration`, `animated`, `gov` — each also reachable at its
  own route (`/login-simple`, `/login-split`, … `/login-gov`). The
  government-style layout has a flag + Emblem of India header, A−/A/A+
  text-size controls, a photo panel and gov header/footer on every auth
  page, all driven by the `gov` block in `src/config/app.ts`.
- Register, forgot/reset password, OTP verification, 2FA with backup
  codes, change password. Demo OTP / 2FA code is always `123456`.
- CAPTCHA on every auth page (shared `NumericCaptcha` component: plain 4-digit code
  in a distorted SVG image, refresh, submit blocked until solved).
- Password-strength checklist on password forms.
- Role-based access control: four seeded roles — **Admin**, **Manager**,
  **Editor**, **Viewer** — over a 36-permission catalog
  (`src/lib/permissions.ts`). The sidebar, routes and buttons are all
  permission-gated (`RequirePermission`, `hasPermission()`). The Roles
  page edits roles and their permission checklists; the next login picks
  up the change.
- Role switcher in the avatar menu: switch the current session between
  roles without logging out (mock mode, for trying the UI as each role).

**Modules**

- **Dashboard** — stat cards, revenue + sales-by-category ApexCharts,
  activity feed. Widgets can be reordered (drag or up/down buttons) and
  hidden from the Customise menu; the layout is saved per user.
- **Tasks** — Kanban board (To do / Doing / Done) with drag-and-drop,
  add-task modal, assignee/priority filters.
- **Export Centre** (`/exports`) — every export the app produces (Users,
  Products, Audit Log, Files, Roles, Components) in one place, with
  status, source, size and re-download.
- **Form Builder** (`/form-builder`) — describe a form as JSON and the
  renderer builds it with Zod validation; live JSON editor with two
  example schemas.
- **Setup** (`/setup`) — first-run checklist (logo, name, theme, auth
  layout, mock vs real API) with a progress banner on the dashboard
  until it is done.
- **Users & Products** — full CRUD with TanStack Table: server-side
  search/filter/pagination, column chooser, saved views, sticky columns,
  bulk status actions, CSV import, create/edit modals with RHF + Zod
  validation, confirm-before-delete dialogs that name the item.
- **Email** — folders, conversations, compose, focus mode, keyboard
  shortcuts (`j`/`k`, `r`, `e`, `#`, `u`, `x`).
- **Messages** — chat threads with focus mode.
- **Files** — file manager (upload/delete, per-type icons).
- **Broadcast** — send broadcasts with a sticky send bar and live preview.
- **Reports** — report list with a sample report on first open.
- **API Keys & Webhooks** — key management and webhook endpoints.
- **Audit Log** — every create/update/delete/role-switch is logged.
- **Sessions** — active session list. **Notifications** — notification
  centre with sound toggle.
- **Settings** — theme (22 palettes, 8 fonts, comfortable/compact
  density, light/dark/auto), language (English/Hindi), branding logo
  upload, notification sound, clear demo data.
- **Components** (`/components`) — 60+ working demos: buttons, forms,
  tables (incl. virtual + infinite lists), sticky table, modals, drawers,
  toasts, tabs, stepper, wizard, charts, kanban board, sortable list,
  calendar, map, chat, rich text, file uploader, image cropper, timeline,
  tree view, command palette and more.
- **Help** (`/help`) — searchable in-app docs: getting started, adding a
  page/CRUD feature, connecting a real API, theming, shortcuts, FAQ.

**Cross-cutting**

- Mock API with localStorage persistence — explore every page with zero
  setup; reset from Settings. Switch to a real backend with one env var
  (see [docs/CONNECT-REAL-API.md](docs/CONNECT-REAL-API.md)).
- Exports on list pages: CSV, XLSX, PDF or Print of the currently
  filtered rows, with async job polling in real-API mode.
- Command palette (`Ctrl/⌘ K`), keyboard shortcuts (`?` lists them,
  `g then d/u/p/…` navigates, `Ctrl/⌘ Shift L` signs out even with a
  modal open), "while you were away" indicator.
- PWA: installable, offline fallback page, API responses cached
  NetworkFirst.
- i18n: English + Hindi; navigation, dashboard and auth pages are
  translated, the rest stays in English for now (`src/lib/i18n.ts`).
- Toasts (max 5, cascading), loading skeletons and progress states
  everywhere, error boundary, 404 / 500 / coming-soon pages.

## Quick start

Prerequisites: **Node.js 24** (see `engines` in `package.json`).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build into dist/
npm run preview  # serve the production build (http://localhost:4173)
npm run test     # Vitest unit tests
npm run test:e2e  # Playwright-core smoke test: login → dashboard → users → broadcast
npm run typecheck
npm run lint
npm run format
```

Copy `.env.example` to `.env` to set `VITE_APP_NAME` or `VITE_API_URL`.
Leave `VITE_API_URL` empty to run on the built-in mock API.

## Demo logins

| Account | Password | Who it is |
| --- | --- | --- |
| `admin@example.com` | `admin123` | Ava Admin — **admin** role, full access to every module including settings and user management |
| `viewer@example.com` | `viewer123` | Ben Viewer — **viewer** role, read-only: can view the dashboard, users, products and other pages, but cannot edit, delete or open settings |
| `multi@example.com` | `multi123` | Mia Multi — **manager and editor** roles. After sign-in a **Choose your role** page asks which role to act as; the session then follows that role only (pick Manager to manage users, Editor to edit products read-only elsewhere) |

Only these three accounts can sign in (the demo OTP / 2FA code is `123456`).
The other seeded users (Cara Manager, Dev Editor, …) exist as rows in the
Users table. To try the app as Manager or Editor, sign in as admin and use
**Switch role** in the avatar menu — the sidebar, routes and buttons update
immediately. Manager can manage users and products and send broadcasts but
cannot change settings or roles; Editor can create/edit products and content
with read-only access elsewhere.

### Try the RBAC demo

1. Sign in as admin and open **Roles** — the **Permission matrix** lists
   every permission (View / Manage) against every role.
2. Tick `users.create` for the **Viewer** role. It saves immediately to
   the mock store (`asb_roles_v1`).
3. Log out and sign in as `viewer@example.com` / `viewer123`. The Users
   page now shows the **New user** button; untick the permission and log
   in again and it is gone. Settings is never visible to the viewer role.
4. The avatar menu also has **Switch role** — Manager / Editor / Viewer
   instantly, without logging out — the sidebar, routes and buttons
   update immediately.
5. **Role selection after sign-in:** a user with more than one role does
   not go straight to the dashboard. Sign in as `multi@example.com` /
   `multi123` and a **Choose your role** page lists Manager and Editor
   with a permission summary each. Pick one and the session acts as that
   role only — its permissions drive the sidebar, routes and buttons —
   until you sign out or switch role. Single-role users skip the page.

Mock data lives in your browser (localStorage): users and products under
`asb_mock_db_v1`, email, messages, broadcast, API keys, webhooks and roles
under their own keys. Nothing leaves your machine in mock mode. Reset it
from Settings, or in DevTools with
`localStorage.removeItem('asb_mock_db_v1')` followed by a refresh.

## How to use & customise

### One-place config — `src/config/app.ts`

Change it here and it changes everywhere: `name` (or `VITE_APP_NAME`),
`shortName`, `tagline`, `primaryColor`, `logoUrl`, the `nav` sidebar menu,
the `features` flags that show or hide whole sections, the footer links,
and `authLayout`. Theme values (palettes, fonts, densities) live in
`src/lib/theme.ts`; the defaults are the `charcoal` palette, `inter` font
and `comfortable` density, and users can still pick their own in Settings.

### Switching auth layouts

Set `authLayout` in `src/config/app.ts` to one of `card`, `simple`,
`split`, `cover`, `social`, `image`, `illustration`, `animated` or `gov` —
that is the layout `/login` renders. (The checked-in value is currently
`gov`, marked TEMP in the config; `card` is the standard default.) Every
layout is also reachable directly without changing config:
`/login-simple`, `/login-split`, `/login-cover`, `/login-social`,
`/login-image`, `/login-illustration`, `/login-animated`, `/login-gov`.
The `gov` layout reads all its text from the `gov` block in `app.ts`
(org/department name, footer line, brand name/tagline, hero pills).

### Connecting a real backend

Set `VITE_API_URL` in `.env` and restart the dev server — the whole app
switches from the mock adapter to the axios client (Bearer token, 401 →
logout). Full contract, endpoint tables and a go-live checklist:
**[docs/CONNECT-REAL-API.md](docs/CONNECT-REAL-API.md)**.

### Adding a page

Three steps, in three files (also documented in-app at `/help`):

1. **Menu** — add a nav item to the `nav` array in `src/config/app.ts`.
   Add `permission` to hide it from roles without that permission, or
   `feature` to tie it to a feature flag.
2. **Route** — in `src/App.tsx`, lazy-import the page and add a route
   inside the `ProtectedRoute` block:
   ```tsx
   const WidgetsPage = lazy(() => import('@/features/widgets/WidgetsPage').then((m) => ({ default: m.WidgetsPage })))

   <Route path="/widgets" element={<RequirePermission permission="widgets.view"><WidgetsPage /></RequirePermission>} />
   ```
3. **Page** — create `src/features/widgets/WidgetsPage.tsx` exporting a
   `WidgetsPage` component. Start from `src/features/misc/StarterPage.tsx`
   for a bare page, or copy `src/features/users/UsersPage.tsx` for a full
   table page. Wrap content in `PageHeader` + `Card` from
   `src/components/ui/primitives.tsx` so it matches the rest of the app.

### Adding a permission / role

1. Add the permission to `PERMISSION_CATALOG` in
   `src/lib/permissions.ts` — the single list every page, the sidebar, the
   Roles matrix and the mock login read from. Name it
   `<area>.view` for read access, `<area>.create|edit|delete` for record
   actions, `<area>.manage` for module-level write access.
2. Use it: `permission: "widgets.view"` on the nav item,
   `<RequirePermission permission="widgets.view">` on the route, and
   `hasPermission('widgets.edit')` around buttons.
3. Add a role (or edit one) on the **Roles** page, ticking the new
   permission — the mock login resolves permissions from the stored role
   definitions, so the next login picks it up. A real backend must return
   the permission strings in the `permissions` array of
   `GET /api/v1/auth/me` (see [docs/CONNECT-REAL-API.md](docs/CONNECT-REAL-API.md)).

## How to deploy

### Static hosting

```bash
npm run build   # produces dist/
```

Serve `dist/` as static files with an SPA fallback (all routes rewrite to
`index.html`). Any static host works — Nginx, Apache, S3 + CloudFront,
Netlify, Vercel, GitHub Pages. The PWA manifest and offline page are
generated into `dist/` by the build.

**Real-API builds:** `VITE_API_URL` is baked in at build time. Set it in
the build environment (`VITE_API_URL=https://api.example.com npm run build`)
— a deployed bundle cannot be re-pointed without rebuilding.

### Docker

The repo ships a `Dockerfile` (multi-stage, Node 24 Alpine): the build
stage runs `npm ci` then `npm run build`; the serve stage installs
`serve@14` globally, copies `dist/` in, and runs
`serve -s dist -l 4173` (the `-s` flag is the SPA fallback), exposing port
4173.

```bash
docker build -t admin-starter .
docker run -p 4173:4173 admin-starter
```

The shipped Dockerfile builds the **mock-mode** bundle (no `VITE_API_URL`
is set during the build). To ship a real-API image, add
`ARG VITE_API_URL` before `RUN npm run build` in the Dockerfile and pass
`--build-arg VITE_API_URL=https://api.example.com` to `docker build`.

## Project structure

```
.
├── Dockerfile            # multi-stage build → serve dist/ on :4173
├── docs/
│   └── CONNECT-REAL-API.md   # real-backend contract & go-live checklist
├── e2e/smoke.mjs         # Playwright-core smoke test (npm run test:e2e)
├── public/               # icons, offline.html, seed assets
├── src/
│   ├── App.tsx           # route table (public auth routes + protected shell)
│   ├── config/app.ts     # THE config: name, nav, features, auth layout, gov
│   ├── lib/
│   │   ├── api/          # axios client, request(), error shape, exports
│   │   ├── store/        # auth, UI/theme, branding, preferences (zustand)
│   │   ├── theme.ts      # palettes, fonts, densities, chart colours
│   │   ├── permissions.ts# the 31-permission catalog
│   │   ├── i18n.ts       # English + Hindi resources
│   │   └── useShortcuts.ts # the global keyboard shortcuts
│   ├── components/
│   │   ├── layout/       # AppShell, sidebar, topbar, auth layouts, guards
│   │   └── ui/           # DataTable, Modal, forms, Captcha, KanbanBoard…
│   ├── features/         # one folder per module: auth, dashboard, users,
│   │                     # products, email, files, messages, broadcast,
│   │                     # reports, roles, audit, sessions, notifications,
│   │                     # api-keys, webhooks, settings, help, components, misc
│   └── mocks/            # mock adapters + seed data (localStorage-backed)
└── vite.config.ts        # Vite + PWA manifest + Vitest config
```

Routes: public — `/login` (+ `/login-simple`, `/login-split`,
`/login-cover`, `/login-social`, `/login-image`, `/login-illustration`,
`/login-animated`, `/login-gov`), `/register`, `/forgot-password`,
`/reset-password`, `/verify-otp`, `/2fa`, `/privacy`, `/terms`;
protected (inside `AppShell`, permission-gated) — `/` → `/dashboard`,
`/users`, `/products`, `/profile`, `/settings`, `/components`, `/email`,
`/files`, `/messages`, `/roles`, `/audit-log`, `/sessions`,
`/notifications`, `/broadcast`, `/api-keys`, `/webhooks`, `/reports`,
`/help`, `/starter`, `/500`, `/coming-soon`, plus a 404 catch-all.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server (http://localhost:5173) |
| `npm run build` | `tsc -b && vite build` — typecheck + production build |
| `npm run preview` | Serve the production build (http://localhost:4173) |
| `npm run test` | `vitest run` — unit tests |
| `npm run test:e2e` | `node e2e/smoke.mjs` — login → dashboard → users → broadcast |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | `eslint src` |
| `npm run format` | `prettier --write src` |

## License

MIT — see [LICENSE](LICENSE).

Copyright (c) 2026 Sarfaraj Ansari.
