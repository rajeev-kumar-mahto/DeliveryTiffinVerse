import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { appConfig } from "@/config/app";
import { SearchInput } from "@/components/ui/forms";
import { Card, EmptyState, PageHeader } from "@/components/ui/primitives";
import { ShortcutKeys } from "@/components/ui/ShortcutsModal";
import { SHORTCUTS } from "@/lib/useShortcuts";

interface HelpSection {
  id: string;
  title: string;
  keywords: string;
  body: ReactNode;
}

function Code({ children }: { children: ReactNode }) {
  return (
    <pre className="bg-body-secondary p-3 rounded small mb-3 overflow-auto">
      {children}
    </pre>
  );
}

const SECTIONS: HelpSection[] = [
  {
    id: "whats-new",
    title: "What's new",
    keywords: "new changelog updates recent features latest",
    body: (
      <ul className="mb-0">
        <li>
          New sign-in looks — split, cover, social and simple layouts to pick
          from.
        </li>
        <li>
          Government-style sign-in (`/login-gov`, or set{" "}
          <code>authLayout: &apos;gov&apos;</code>): flag + Emblem of India
          header, A−/A/A+ text-size controls, sugarcane photo panel, and the
          same gov header/footer on register, forgot/reset, verify OTP and 2FA
          — all text from the <code>gov</code> block in{" "}
          <code>src/config/app.ts</code>.
        </li>
        <li>
          Progress and loading states everywhere, so you always see what is
          happening instead of a blank page.
        </li>
        <li>Email and Messages redesigned around folders and conversations.</li>
        <li>
          Broadcasts and Reports polished — a sticky send bar, a live preview
          that shows your title, and a sample report on first open.
        </li>
        <li>
          Easier sign-in security — password strength as you type, one-time
          codes that submit themselves, and a resend countdown.
        </li>
        <li>
          This round of fixes — clearer wording, tidier tables and dates, and
          a redesigned sidebar highlight.
        </li>
      </ul>
    ),
  },
  {
    id: "getting-started",
    title: "Getting started",
    keywords: "install dev run start login demo mock admin viewer password otp",
    body: (
      <>
        <p>
          {appConfig.name} runs with <strong>no backend</strong>: leave{" "}
          <code>VITE_API_URL</code> empty and the built-in mock API answers
          every request. Set it to a real API base URL and the same pages talk
          to your server instead (see &ldquo;How to connect a real API&rdquo;
          below).
        </p>
        <Code>{`npm install
npm run dev # http://localhost:5173`}</Code>
        <p>
          Sign in with either demo account. The demo OTP / 2FA code is always{" "}
          <code>123456</code>.
        </p>
        <div className="table-responsive">
          <table className="table table-sm align-middle">
            <thead>
              <tr>
                <th scope="col">Account</th>
                <th scope="col">Password</th>
                <th scope="col">Who it is</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>admin@example.com</code>
                </td>
                <td>
                  <code>admin123</code>
                </td>
                <td>
                  Ava Admin — admin role, can view and edit users, products and
                  settings.
                </td>
              </tr>
              <tr>
                <td>
                  <code>viewer@example.com</code>
                </td>
                <td>
                  <code>viewer123</code>
                </td>
                <td>
                  Ben Viewer — viewer role, can view the dashboard, users and
                  products but not edit them.
                </td>
              </tr>
              <tr>
                <td>
                  <code>multi@example.com</code>
                </td>
                <td>
                  <code>multi123</code>
                </td>
                <td>
                  Mia Multi — manager <em>and</em> editor roles. After sign-in
                  a <strong>Choose your role</strong> page asks which role to
                  act as; the sidebar, routes and buttons then follow that
                  role only. Sign in again and pick the other role to compare.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mb-0">
          Mock data lives in your browser (localStorage) — users and products
          under the key <code>asb_mock_db_v1</code>, email, messages, broadcast,
          API keys and webhooks under their own keys. Nothing leaves your
          machine in mock mode.
        </p>
      </>
    ),
  },
  {
    id: "add-a-page",
    title: "How to add a page",
    keywords: "new page route nav menu app.tsx sidebar",
    body: (
      <>
        <p className="mb-2">Three steps, in three files:</p>
        <ol className="mb-3">
          <li>
            <strong>Menu</strong> — add a nav item in{" "}
            <code>src/config/app.ts</code> (the <code>nav</code> array in{" "}
            <code>appConfig</code>). The sidebar reads it, so the item appears
            everywhere automatically. Add <code>permission</code> to hide it
            from roles without that permission, or <code>feature</code> to tie
            it to a feature flag.
          </li>
          <li>
            <strong>Route</strong> — in <code>src/App.tsx</code>, lazy-import
            the page and add a route inside the <code>ProtectedRoute</code>{" "}
            block, next to the other pages:
          </li>
        </ol>
        <Code>{`const WidgetsPage = lazy(() => import('@/features/widgets/WidgetsPage').then((m) => ({ default: m.WidgetsPage })))

{/* inside <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}> */}
<Route path="/widgets" element={<RequirePermission permission="widgets.view"><WidgetsPage /></RequirePermission>} />`}</Code>
        <p className="mb-0">
          <strong>Page</strong> — create{" "}
          <code>src/features/widgets/WidgetsPage.tsx</code> exporting a{" "}
          <code>WidgetsPage</code> component. Start from the{" "}
          <Link to="/starter">Starter page</Link> — its &ldquo;Start a new
          page&rdquo; section has the bare page skeleton — or copy{" "}
          <code>src/features/users/UsersPage.tsx</code> for a full table page. Wrap the content in <code>PageHeader</code> + <code>Card</code>{" "}
          from <code>src/components/ui/primitives.tsx</code> so it matches the
          rest of the app.
        </p>
      </>
    ),
  },
  {
    id: "add-a-crud-feature",
    title: "How to add a CRUD feature",
    keywords:
      "crud copy users create read update delete table form modal zod react query",
    body: (
      <>
        <p>
          Copy the Users feature — it is the reference implementation. Duplicate{" "}
          <code>src/features/users/</code> to{" "}
          <code>src/features/&lt;name&gt;/</code> and rename the pieces:
        </p>
        <div className="table-responsive">
          <table className="table table-sm align-middle">
            <thead>
              <tr>
                <th scope="col">File</th>
                <th scope="col">What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>types.ts</code>
                </td>
                <td>
                  The record interface, a Zod <code>userSchema</code> for the
                  form, and <code>toInput</code> / <code>toFormValues</code>{" "}
                  converters between form values and the API payload.
                </td>
              </tr>
              <tr>
                <td>
                  <code>api.ts</code>
                </td>
                <td>
                  One object (<code>usersApi</code>) with <code>list</code>,{" "}
                  <code>listAll</code>, <code>create</code>, <code>update</code>
                  , <code>remove</code> and <code>bulkStatus</code>. Each call
                  uses the mock adapter when no API is configured and{" "}
                  <code>request()</code> against{" "}
                  <code>/api/v1/&lt;resource&gt;</code> when one is.
                </td>
              </tr>
              <tr>
                <td>
                  <code>hooks.ts</code>
                </td>
                <td>
                  React Query hooks (<code>useUsers</code>,{" "}
                  <code>useCreateUser</code>, …). Mutations invalidate the{" "}
                  <code>[&apos;users&apos;]</code> query key so the table
                  refreshes.
                </td>
              </tr>
              <tr>
                <td>
                  <code>UserFormModal.tsx</code>
                </td>
                <td>
                  The create/edit dialog, built on the shared <code>Modal</code>{" "}
                  + <code>Field</code> components with Zod validation.
                </td>
              </tr>
              <tr>
                <td>
                  <code>UsersPage.tsx</code>
                </td>
                <td>
                  The page itself: <code>PageHeader</code>, stat cards,{" "}
                  <code>DataTable</code> (TanStack Table), filters kept in the
                  URL search params, column chooser, saved views, bulk actions,
                  CSV import and <code>ExportMenu</code>.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mb-0">
          Gate the buttons with{" "}
          <code>hasPermission(&apos;users.edit&apos;)</code> (from the auth
          store) and the route with <code>RequirePermission</code>, exactly as
          Users does — the viewer demo account then sees the page read-only.
        </p>
      </>
    ),
  },
  {
    id: "roles-permissions",
    title: "Roles & permissions (RBAC)",
    keywords:
      "rbac roles permissions viewer admin manager editor sidebar hide buttons",
    body: (
      <>
        <p>
          Every menu item, route and action button is gated by a permission.
          A role without the permission does not see the item at all — the
          sidebar hides the page, the route shows a “Not allowed” page, and
          the button is hidden (never just greyed out).
        </p>
        <p>
          <strong>Try it in 2 minutes:</strong>
        </p>
        <ol className="mb-3">
          <li>
            Sign in as admin (<code>admin@example.com</code> /{" "}
            <code>admin123</code>) and open <strong>Roles</strong>.
          </li>
          <li>
            In the <strong>Permission matrix</strong>, tick{" "}
            <code>users.create</code> for the <strong>Viewer</strong> role — it
            saves immediately.
          </li>
          <li>
            Log out and sign in as viewer (<code>viewer@example.com</code> /{" "}
            <code>viewer123</code>). The Users page now shows the{" "}
            <strong>New user</strong> button.
          </li>
          <li>
            Unticking it and logging in again hides the button — and Settings
            is never visible to the viewer role, because it has no{" "}
            <code>settings.view</code> permission.
          </li>
        </ol>
        <p>
          Permissions live in one list, <code>PERMISSION_CATALOG</code> in{" "}
          <code>src/lib/permissions.ts</code> — <code>&lt;area&gt;.view</code>{" "}
          for read access, <code>&lt;area&gt;.create|edit|delete</code> for
          record actions, <code>&lt;area&gt;.manage</code> for module-level
          write access. Roles are stored in the browser (
          <code>asb_roles_v1</code>) and the mock login resolves a user&apos;s
          permissions from their stored role, so edits apply at the next
          login. You can also switch role instantly from the avatar menu
          (Switch role) — the sidebar, routes and buttons update without
          logging out. And if a user has more than one role, sign-in stops
          at a <strong>Choose your role</strong> page first: try it with{" "}
          <code>multi@example.com</code> / <code>multi123</code> (manager
          and editor) — the session then acts as the picked role only, with
          just that role&apos;s permissions, until you sign out or switch.
        </p>
        <p className="mb-0">
          To add a new permission, add it to the catalog, put{" "}
          <code>permission: &quot;widgets.view&quot;</code> on the nav item,{" "}
          <code>&lt;RequirePermission permission=&quot;widgets.view&quot;&gt;</code>{" "}
          on the route, and{" "}
          <code>hasPermission(&apos;widgets.edit&apos;)</code> around the
          button — see “How to add a page” and “Adding a permission / role”
          in the README.
        </p>
      </>
    ),
  },
  {
    id: "connect-a-real-api",
    title: "How to connect a real API",
    keywords: "api backend server VITE_API_URL axios endpoints REST",
    body: (
      <>
        <p>
          Copy <code>.env.example</code> to <code>.env</code> and set the base
          URL. Empty means mock mode; any value switches the whole app to the
          real API:
        </p>
        <Code>{`VITE_API_URL=https://api.example.com
VITE_APP_NAME=Admin Starter`}</Code>
        <p>
          <code>src/lib/api/client.ts</code> is the only HTTP client: an axios
          instance whose base URL is <code>VITE_API_URL</code> (trailing slash
          stripped). It attaches the JWT as a <code>Bearer</code> token on every
          request and logs the user out on any <code>401</code>.{" "}
          <code>isApiMode()</code> is true whenever <code>VITE_API_URL</code> is
          set — every feature&rsquo;s <code>api.ts</code> branches on it, so
          mock and real mode share the same page code.
        </p>
        <p>
          Your API needs to serve these endpoints (all JSON, all under the base
          URL). List endpoints take the same query params: <code>page</code>,{" "}
          <code>pageSize</code>, <code>search</code>, plus <code>status</code>,{" "}
          <code>role</code>, <code>from</code>, <code>to</code> where the
          feature filters on them.
        </p>
        <div className="table-responsive">
          <table className="table table-sm align-middle">
            <thead>
              <tr>
                <th scope="col">Feature</th>
                <th scope="col">Endpoints the app calls</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Auth</td>
                <td>
                  <code>POST /api/v1/auth/login</code>,{" "}
                  <code>GET /api/v1/auth/me</code>,{" "}
                  <code>POST /api/v1/auth/change-password</code>,{" "}
                  <code>POST /api/v1/auth/register</code>,{" "}
                  <code>POST /api/v1/auth/forgot-password</code>,{" "}
                  <code>POST /api/v1/auth/reset-password</code>,{" "}
                  <code>POST /api/v1/auth/verify-otp</code>,{" "}
                  <code>POST /api/v1/auth/verify-otp/resend</code>,{" "}
                  <code>POST /api/v1/auth/two-factor/verify</code>,{" "}
                  <code>POST /api/v1/auth/two-factor/backup-code</code>
                </td>
              </tr>
              <tr>
                <td>Dashboard</td>
                <td>
                  <code>GET /api/v1/dashboard</code>
                </td>
              </tr>
              <tr>
                <td>Users</td>
                <td>
                  <code>GET /api/v1/users</code>,{" "}
                  <code>POST /api/v1/users</code>,{" "}
                  <code>PUT /api/v1/users/:id</code>,{" "}
                  <code>DELETE /api/v1/users/:id</code>,{" "}
                  <code>PATCH /api/v1/users/bulk-status</code>
                </td>
              </tr>
              <tr>
                <td>Products</td>
                <td>
                  <code>GET /api/v1/products</code>,{" "}
                  <code>POST /api/v1/products</code>,{" "}
                  <code>PUT /api/v1/products/:id</code>,{" "}
                  <code>DELETE /api/v1/products/:id</code>,{" "}
                  <code>PATCH /api/v1/products/bulk-status</code>
                </td>
              </tr>
              <tr>
                <td>Exports</td>
                <td>
                  <code>GET /api/v1/exports/:jobId</code> — polled until the job
                  is <code>READY</code> (see the FAQ below for how mock mode
                  differs)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mb-0">
          Email, files, messages, broadcast, roles, audit log, sessions,
          notifications, API keys and webhooks currently run on the mock
          adapters only — they have no <code>request()</code> calls yet, so
          connecting a real API does not change them. Add their endpoints in the
          same <code>api.ts</code> pattern when your backend is ready.
        </p>
      </>
    ),
  },
  {
    id: "theme-branding",
    title: "How to change theme & branding in one place",
    keywords:
      "theme color palette brand logo font density dark mode charcoal teal",
    body: (
      <>
        <p>
          Two files are the single source of truth.{" "}
          <code>src/config/app.ts</code> holds the app identity —{" "}
          <code>name</code> (or <code>VITE_APP_NAME</code>),{" "}
          <code>shortName</code>, <code>tagline</code>,{" "}
          <code>primaryColor</code> (<code>{appConfig.primaryColor}</code>{" "}
          charcoal by default), <code>logoUrl</code>, the{" "}
          <code>authLayout</code> (<code>card</code> by default;{" "}
          <code>simple</code>, <code>split</code>, <code>cover</code>,{" "}
          <code>social</code> and <code>gov</code> variants live at their own
          login routes), the <code>gov</code> block (org/department name,
          footer line, brand name/tagline, hero pills) that drives the
          government-style login and the gov header/footer on the other auth
          pages, the <code>features</code> flags that show or hide whole
          sections, the sidebar <code>nav</code> and the footer. Change it
          there and every page, the sidebar, the topbar, the auth layouts and
          the footer follow.
        </p>
        <p>
          <code>src/lib/theme.ts</code> holds the theme values: 22 palettes
          (charcoal is <code>DEFAULT_PALETTE</code>; teal is still available), 8
          fonts, and the <code>comfortable</code> / <code>compact</code>{" "}
          densities. The appearance store (<code>src/lib/store/ui.ts</code>)
          persists the user&rsquo;s theme, palette, font and density in the
          browser, and the topbar theme button opens the picker.
        </p>
        <p className="mb-0">
          The logo is the <code>LogoMark</code> component (
          <code>src/components/ui/LogoMark.tsx</code>): it shows the uploaded
          image from the branding store (<code>src/lib/store/branding.ts</code>,
          saved as a data URL under the localStorage key <code>asb_logo</code>)
          and falls back to the charcoal monogram with the{" "}
          <code>shortName</code> (currently &ldquo;AS&rdquo;). Upload a logo in
          Settings &rarr; Branding (PNG/SVG/JPG, max ~2MB, light + dark
          preview); Remove restores the monogram.
        </p>
      </>
    ),
  },
  {
    id: "shortcuts",
    title: "Keyboard shortcuts",
    keywords: "keyboard shortcuts keys command palette navigation",
    body: (
      <>
        <p>
          Press <kbd>?</kbd> anywhere to open the shortcuts popup. The full
          list:
        </p>
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead>
              <tr>
                <th scope="col" style={{ width: 180 }}>
                  Keys
                </th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {SHORTCUTS.map((shortcut) => (
                <tr key={shortcut.keys}>
                  <td>
                    <ShortcutKeys keys={shortcut.keys} />
                  </td>
                  <td>{shortcut.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    id: "faq",
    title: "FAQ",
    keywords:
      "faq questions data reset logo export free open source licence license",
    body: (
      <>
        <h6>Where is data stored?</h6>
        <p>
          In mock mode, in your browser&rsquo;s localStorage: users and products
          under <code>asb_mock_db_v1</code>, and email, messages, broadcast, API
          keys, webhooks and chat under their own keys. In real-API mode, data
          lives in your server&rsquo;s database and the browser only keeps the
          session token and UI preferences (theme, language, sidebar state).
        </p>
        <h6>How do I reset demo data?</h6>
        <p>
          Clear the mock store and reload: in DevTools, run{" "}
          <code>localStorage.removeItem(&apos;asb_mock_db_v1&apos;)</code> (and
          the other feature keys if you changed those too), then refresh — the
          seed users and products come back. Signing out does not reset data.
        </p>
        <h6>How do I change the logo?</h6>
        <p>
          The logo comes from the branding store (
          <code>src/lib/store/branding.ts</code>, localStorage key{" "}
          <code>asb_logo</code>) and is rendered by <code>LogoMark</code> on the
          login pages; the sidebar shows the <code>shortName</code> monogram.
          Until a Settings upload control is added, set it with{" "}
          <code>useBrandingStore.getState().setLogo(dataUrl)</code>. The{" "}
          <code>logoUrl</code> field in <code>app.ts</code> is empty by default.
        </p>
        <h6>How do exports work?</h6>
        <p>
          The <code>ExportMenu</code> on list pages exports the currently
          filtered rows as CSV, XLSX, PDF or Print. In mock mode the file is
          built in the browser and the export job is simulated (
          <code>QUEUED → PROCESSING → READY</code>). In real-API mode the app
          polls <code>GET /api/v1/exports/:jobId</code> until your backend
          reports the job <code>READY</code>.
        </p>
        <h6>Is it really free / open-source?</h6>
        <p>
          Yes — this is a starter template: free to use as the starting point
          for your own projects, it runs with no backend and no paid services in
          mock mode, and the only costs are the ones your own hosting or API
          adds. Note there is currently no <code>LICENSE</code> file in the repo
          root, so check the project README for the exact licence terms before
          redistributing it.
        </p>
        <h6 className="mb-1">Why do some pages look untranslated?</h6>
        <p className="mb-0">
          Translations are partial: English and Hindi only, and only the
          navigation, dashboard and auth pages are translated (
          <code>src/lib/i18n.ts</code>, language stored under{" "}
          <code>asb_lang</code>). Everything else stays in English for now — add
          a language by adding one resource object in that file.
        </p>
      </>
    ),
  },
];

export function HelpPage() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      q
        ? SECTIONS.filter((section) =>
            `${section.title} ${section.keywords}`.toLowerCase().includes(q),
          )
        : SECTIONS,
    [q],
  );

  return (
    <>
      <PageHeader
        title="Help & docs"
        subtitle={`Everything about ${appConfig.name} — setup, adding pages and features, the real API, theming, shortcuts and FAQ.`}
      />
      <div className="alert alert-info" role="note">
        Translations are partial: English and Hindi only, and only the
        navigation, dashboard and auth pages are translated. The rest of this
        app stays in English for now.
      </div>
      <div className="alert alert-info" role="note">
        Demo data — this starter runs on built-in demo data, so you can explore
        every page with no backend and no setup. The users, products, emails
        and reports you see are samples saved in your own browser; change or
        delete them freely, and reset everything from Settings whenever you
        want a fresh start.
      </div>
      <div className="mb-3" style={{ maxWidth: 560 }}>
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search the docs…"
        />
      </div>
      {visible.length > 0 && (
        <div className="d-flex flex-wrap gap-2 mb-3">
          {visible.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="btn btn-sm btn-outline-secondary"
            >
              {section.title}
            </a>
          ))}
        </div>
      )}
      {visible.length === 0 ? (
        <Card>
          <EmptyState
            title="No help topics match"
            message={`Nothing matched “${query.trim()}”. Try a different word, or browse the shortcuts and FAQ below.`}
          />
        </Card>
      ) : (
        <div className="d-flex flex-column gap-3">
          {visible.map((section) => (
            <Card
              key={section.id}
              title={section.title}
              className="scroll-mt-3"
            >
              <div
                id={section.id}
                className="visually-hidden"
                aria-hidden="true"
              />
              {section.body}
            </Card>
          ))}
        </div>
      )}
      <p className="text-muted small mt-3 mb-0">
        Still stuck? Check the project README for the full feature list, or open{" "}
        <Link to="/settings">Settings</Link> for theme, language and account
        options.
      </p>
    </>
  );
}
