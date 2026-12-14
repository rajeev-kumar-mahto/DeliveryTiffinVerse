import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Check,
  Copy,
  FilePlus2,
  KeyRound,
  LayoutDashboard,
  Mail,
  Megaphone,
  MessageSquare,
  Moon,
  Rocket,
  ScrollText,
  Settings,
  Shapes,
  ShieldCheck,
  Sun,
  Table as TableIcon,
  Webhook,
  ListChecks,
  FormInput,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { appConfig } from "@/config/app";
import { useUiStore } from "@/lib/store/ui";
import { Button } from "@/components/ui/primitives";
import { LogoMark } from "@/components/ui/LogoMark";
import { resolveTheme } from "@/lib/theme";

const SNIPPET = `import { PageHeader, Card } from '@/components/ui/primitives'

export function MyPage() {
  return (
    <>
      <PageHeader
        title="My page"
        subtitle="One line about this page."
      />
      <Card title="Card title">
        <p>Page content goes here.</p>
      </Card>
    </>
  )
}`;

const COMMANDS = [
  { label: "Install dependencies", command: "npm install" },
  { label: "Start the dev server", command: "npm run dev" },
  { label: "Production build", command: "npm run build" },
  { label: "Run the test suite", command: "npm test" },
];

const DEMO_LOGINS = [
  {
    role: "Admin",
    detail: "Full access — every page and action.",
    email: "admin@example.com",
    password: "admin123",
  },
  {
    role: "Viewer",
    detail: "Read-only — sidebar and buttons hide what it cannot do.",
    email: "viewer@example.com",
    password: "viewer123",
  },
  {
    role: "Multi-role",
    detail: "Manager + Editor — pick a role after sign-in.",
    email: "multi@example.com",
    password: "multi123",
  },
];

interface Feature {
  icon: LucideIcon;
  title: string;
  line: string;
  url: string;
}

const FEATURES: Feature[] = [
  {
    icon: ShieldCheck,
    title: "Auth, 9 layouts + gov",
    line: "Card, split, cover, social, image, illustration, animated — plus a government-style login.",
    url: "/login-gov",
  },
  {
    icon: KeyRound,
    title: "RBAC + role selection",
    line: "Permissions hide sidebar items and buttons; multi-role users pick a role after sign-in.",
    url: "/roles",
  },
  {
    icon: Mail,
    title: "Email",
    line: "Gmail-style folders, labels, snooze, threads, compose with undo-send.",
    url: "/email",
  },
  {
    icon: MessageSquare,
    title: "Messages",
    line: "Conversations with status badges, quoted openers and a floating chat widget.",
    url: "/messages",
  },
  {
    icon: TableIcon,
    title: "Smart tables",
    line: "Sticky header and columns, column chooser, saved views, bulk actions, CSV import/export.",
    url: "/users",
  },
  {
    icon: BarChart3,
    title: "Charts & KPIs",
    line: "Dashboard analytics, per-page KPI strips and a fixed categorical colour palette.",
    url: "/dashboard",
  },
  {
    icon: Shapes,
    title: "Components library",
    line: "98 live demos with copyable code — buttons, forms, tables, feedback, charts and more.",
    url: "/components",
  },
  {
    icon: FormInput,
    title: "Form builder",
    line: "Describe a form in JSON and get a validated form, with a live editor to try it.",
    url: "/form-builder",
  },
  {
    icon: ListChecks,
    title: "Tasks board",
    line: "Kanban tasks with drag between columns, assignees, priorities and due dates.",
    url: "/tasks",
  },
  {
    icon: Megaphone,
    title: "Broadcast",
    line: "Announcements to everyone, a role or named users — as toast, banner or full-screen alert.",
    url: "/broadcast",
  },
  {
    icon: Webhook,
    title: "API keys & webhooks",
    line: "Scoped keys with revoke and expiry, webhook endpoints with test delivery.",
    url: "/api-keys",
  },
  {
    icon: ScrollText,
    title: "Audit log & exports",
    line: "Every mock mutation writes an audit entry; exports land in one re-downloadable centre.",
    url: "/audit-log",
  },
];

const ALSO_INSIDE = [
  "PWA — installable, works offline",
  "English + Hindi",
  "Dark mode",
  "Keyboard shortcuts",
  "Saved views",
  "Focus mode",
  "Captcha on every auth page",
  "Notifications with sound toggle",
];

export function StarterPage() {
  const navigate = useNavigate();
  const pushToast = useUiStore((state) => state.pushToast);
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const [copied, setCopied] = useState<string | null>(null);

  const copyText = async (key: string, text: string, title: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied((current) => (current === key ? null : current)), 2000);
      pushToast({ title, message: "Copied to clipboard.", variant: "success" });
    } catch {
      pushToast({
        title: "Copy failed",
        message: "Select the code block and copy it manually.",
        variant: "danger",
      });
    }
  };

  const useLogin = (email: string, password: string) => {
    navigate("/login", { state: { email, password } });
  };

  return (
    <div className="min-vh-100 d-flex flex-column bg-body">
      <header className="border-bottom bg-body">
        <div className="container d-flex align-items-center justify-content-between py-3">
          <Link to="/starter" className="d-flex align-items-center gap-2 text-decoration-none text-body">
            <LogoMark size={32} />
            <span className="fw-bold fs-5">{appConfig.name}</span>
          </Link>
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-light"
              aria-label="Toggle theme"
              onClick={toggleTheme}
            >
              {resolveTheme(theme) === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <Link className="btn btn-dark" to="/login">
              Open the demo
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-grow-1">
        <section className="container py-5">
          <div className="row justify-content-center">
            <div className="col-12 col-lg-8 text-center">
              <span className="badge text-bg-light border mb-3">
                Free · MIT · React + Bootstrap
              </span>
              <h1 className="display-6 fw-bold mb-2">{appConfig.name}</h1>
              <p className="fs-5 text-muted mb-2">{appConfig.tagline}</p>
              <p className="text-muted mb-4">
                A production-ready admin starter with auth, permissions, email,
                messages, tables, charts and 98 reusable components — mock-backed,
                so it runs with no backend, and ready to point at a real API.
              </p>
              <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
                <Link className="btn btn-dark btn-lg" to="/login">
                  <Rocket size={18} className="me-2" />
                  Open the demo
                </Link>
                <Link className="btn btn-outline-secondary btn-lg" to="/components">
                  <Shapes size={18} className="me-2" />
                  Browse components
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="container pb-5">
          <h2 className="h4 fw-bold mb-1">What&apos;s inside</h2>
          <p className="text-muted mb-4">
            Every feature below is a real, working page in this starter — not a mock-up.
          </p>
          <div className="row g-3">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="col-12 col-sm-6 col-lg-4">
                <Link
                  to={feature.url}
                  className="card h-100 text-decoration-none text-body"
                >
                  <div className="card-body">
                    <feature.icon size={20} className="mb-2" aria-hidden="true" />
                    <h3 className="h6 fw-bold mb-1">{feature.title}</h3>
                    <p className="text-muted small mb-0">{feature.line}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
          <div className="d-flex flex-wrap gap-2 mt-4">
            {ALSO_INSIDE.map((item) => (
              <span key={item} className="badge text-bg-light border fw-normal">
                {item}
              </span>
            ))}
          </div>
        </section>

        <section className="container pb-5">
          <div className="row g-3">
            <div className="col-12 col-lg-6">
              <div className="card h-100">
                <div className="card-body">
                  <h2 className="h5 fw-bold mb-1">Quick start</h2>
                  <p className="text-muted small mb-3">
                    Node 24, then four commands. The demo runs entirely on the
                    built-in mock API — no backend needed.
                  </p>
                  {COMMANDS.map((item) => (
                    <div key={item.command} className="mb-2">
                      <div className="small text-muted mb-1">{item.label}</div>
                      <div className="d-flex align-items-center gap-2">
                        <pre className="bg-body-secondary border rounded px-3 py-2 mb-0 flex-grow-1 overflow-auto">
                          <code>{item.command}</code>
                        </pre>
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm flex-shrink-0"
                          onClick={() => void copyText(item.command, item.command, "Command copied")}
                          aria-label={`Copy ${item.command}`}
                        >
                          {copied === item.command ? <Check size={16} /> : <Copy size={16} />}
                        </button>
                      </div>
                    </div>
                  ))}
                  <hr />
                  <h3 className="h6 fw-bold mb-2">Try it without signing up</h3>
                  {DEMO_LOGINS.map((login) => (
                    <div
                      key={login.email}
                      className="d-flex flex-wrap align-items-center justify-content-between gap-2 border rounded p-2 mb-2"
                    >
                      <div>
                        <div className="fw-semibold small">{login.role}</div>
                        <div className="text-muted small">{login.detail}</div>
                        <code className="small text-break">
                          {login.email} / {login.password}
                        </code>
                      </div>
                      <Button
                        size="sm"
                        variant="outline-secondary"
                        onClick={() => useLogin(login.email, login.password)}
                      >
                        Use this login
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-6">
              <div className="card h-100">
                <div className="card-body">
                  <h2 className="h5 fw-bold mb-1">Customise in one place</h2>
                  <p className="text-muted small mb-3">
                    Name, logo, menu, branding and the auth layout change in one
                    file and apply everywhere — no page-by-page edits.
                  </p>
                  <pre className="bg-body-secondary border rounded p-3 mb-3 overflow-auto">
                    <code>{`// src/config/app.ts — name, tagline, logo, menu, auth layout
export const appConfig = {
  name: "${appConfig.name}",
  tagline: "${appConfig.tagline}",
  authLayout: "card", // card | split | cover | gov …
};

// src/lib/theme.ts — colours, palettes, fonts`}</code>
                  </pre>
                  <ul className="text-muted small mb-3">
                    <li className="mb-1">
                      Pick the login look in{" "}
                      <code>authLayout</code> — nine layouts, including the
                      government-style <code>gov</code> one.
                    </li>
                    <li className="mb-1">
                      Swap the mock API for a real backend with{" "}
                      <code>VITE_API_URL</code> — see{" "}
                      <code>docs/CONNECT-REAL-API.md</code>.
                    </li>
                    <li>
                      Add a page from the skeleton below, a route in{" "}
                      <code>src/App.tsx</code> and a nav entry in{" "}
                      <code>src/config/app.ts</code>.
                    </li>
                  </ul>
                  <Link className="btn btn-outline-primary" to="/setup">
                    <Settings size={16} className="me-2" />
                    Open the setup checklist
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="container pb-5">
          <div className="card">
            <div className="card-body">
              <h2 className="h5 fw-bold mb-1 d-flex align-items-center gap-2">
                <FilePlus2 size={18} /> Start a new page
              </h2>
              <p className="text-muted small mb-3">
                Copy this file to your feature folder, for example{" "}
                <code>src/features/orders/OrdersPage.tsx</code>, rename the
                component, add a lazy route in <code>src/App.tsx</code> and a nav
                entry in <code>src/config/app.ts</code>.
              </p>
              <pre className="bg-body-secondary border rounded p-3 mb-3 overflow-auto">
                <code>{SNIPPET}</code>
              </pre>
              <div className="d-flex flex-wrap gap-2">
                <Button onClick={() => void copyText("snippet", SNIPPET, "Snippet copied")}>
                  <Copy size={16} className="me-1" /> Copy snippet
                </Button>
                <Link className="btn btn-outline-secondary" to="/dashboard">
                  <LayoutDashboard size={16} className="me-1" /> Back to dashboard
                </Link>
              </div>
              <p className="text-muted small mb-0 mt-3">
                Shared building blocks live in{" "}
                <code>src/components/ui/primitives.tsx</code>,{" "}
                <code>src/components/ui/DataTable.tsx</code> and{" "}
                <code>src/components/ui/display.tsx</code>. Mock data goes in{" "}
                <code>src/mocks/</code> and is loaded with TanStack Query — see
                the Users page for the full CRUD pattern.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-top py-3">
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-2 small text-muted">
          <span>
            © {new Date().getFullYear()} {appConfig.name}. All rights reserved.
          </span>
          <span className="d-flex gap-3">
            <Link to="/starter" className="text-muted text-decoration-none">
              Starter
            </Link>
            <Link to="/help" className="text-muted text-decoration-none">
              Help
            </Link>
            <Link to="/privacy" className="text-muted text-decoration-none">
              Privacy
            </Link>
            <Link to="/terms" className="text-muted text-decoration-none">
              Terms
            </Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
