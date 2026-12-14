import {
  AlertTriangle,
  BarChart3,
  Bell,
  CircleHelp,
  ClipboardList,
  Download,
  FilePlus2,
  FormInput,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  Mail,
  Megaphone,
  MessageSquare,
  MonitorSmartphone,
  Package,
  Rocket,
  ScrollText,
  Settings,
  Shapes,
  ShieldCheck,
  Users,
  Webhook,
  FolderOpen,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/**
 * SINGLE SOURCE OF TRUTH — change it here, it changes everywhere.
 * App name, tagline, logo mark, primary colour, default font, sidebar menu,
 * feature flags, footer and the auth layout all live in this one file.
 * Pages, sidebar, topbar, auth layouts, settings and the PWA manifest all
 * read from `appConfig` — no page hardcodes the app name, a colour or a menu.
 * Theme values (palettes, fonts, densities) live in `src/lib/theme.ts`.
 */

export type AuthLayoutId =
  | "card"
  | "simple"
  | "split"
  | "cover"
  | "social"
  | "image"
  | "illustration"
  | "animated"
  | "gov";

/** Government-style auth branding (the `gov` layout). Every string the gov
    header, hero panel and footer show comes from here — no gov text is
    hardcoded in a component. Point `brandName`/`brandTagline` at your own
    product and the gov layout rebrands with it. */
export interface GovConfig {
  orgName: string;
  department: string;
  footerLine: string;
  brandName: string;
  brandTagline: string;
  heroPills: string[];
}

export interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
  permission?: string;
  /** Feature flag that must be on for this item to show. */
  feature?: keyof AppFeatures;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export interface AppFeatures {
  products: boolean;
  componentsDemo: boolean;
  email: boolean;
  files: boolean;
  messages: boolean;
  broadcast: boolean;
  apiKeys: boolean;
  webhooks: boolean;
  reports: boolean;
  help: boolean;
}

export interface AppConfig {
  name: string;
  shortName: string;
  tagline: string;
  primaryColor: string;
  logoUrl: string;
  /** Which login layout /login uses. Other variants live at /login-simple, /login-split, /login-cover, /login-social, /login-image, /login-illustration, /login-animated, /login-gov. */
  authLayout: AuthLayoutId;
  /** Government-style auth branding — read by the `gov` layout only. */
  gov: GovConfig;
  features: AppFeatures;
  footer: { links: { label: string; url: string }[] };
  nav: NavGroup[];
}

export const appConfig: AppConfig = {
  name: import.meta.env.VITE_APP_NAME || "Admin Starter",
  shortName: "AS",
  tagline: "A reusable admin starter",
  primaryColor: "#1F2937",
  logoUrl: "",
  authLayout: "card",
  gov: {
    orgName: "Government of India",
    department: "Department of Food and Public Distribution",
    footerLine:
      "© 2026 Department of Food and Public Distribution, Ministry of Consumer Affairs, Food and Public Distribution, Government of India.",
    brandName: import.meta.env.VITE_APP_NAME || "Admin Starter",
    brandTagline: "A reusable admin starter",
    heroPills: ["Role-based access", "Season & release data", "Unified reporting"],
  },
  features: {
    products: true,
    componentsDemo: true,
    email: true,
    files: true,
    messages: true,
    broadcast: true,
    apiKeys: true,
    webhooks: true,
    reports: true,
    help: true,
  },
  footer: {
    links: [
      { label: "Help", url: "/help" },
      { label: "Privacy", url: "/privacy" },
      { label: "Terms", url: "/terms" },
    ],
  },
  nav: [
    {
      label: "Main",
      items: [
        {
          title: "Dashboard",
          url: "/dashboard",
          icon: LayoutDashboard,
          permission: "dashboard.view",
        },
        {
          title: "Users",
          url: "/users",
          icon: Users,
          permission: "users.view",
        },
        {
          title: "Products",
          url: "/products",
          icon: Package,
          permission: "products.view",
          feature: "products",
        },
        { title: "Email", url: "/email", icon: Mail, permission: "email.view", feature: "email" },
        { title: "Files", url: "/files", icon: FolderOpen, permission: "files.view", feature: "files" },
        {
          title: "Messages",
          url: "/messages",
          icon: MessageSquare,
          permission: "messages.view",
          feature: "messages",
        },
        {
          title: "Broadcast",
          url: "/broadcast",
          icon: Megaphone,
          permission: "broadcast.view",
          feature: "broadcast",
        },
        {
          title: "Reports",
          url: "/reports",
          icon: BarChart3,
          permission: "reports.view",
          feature: "reports",
        },
        {
          title: "Tasks",
          url: "/tasks",
          icon: ClipboardList,
          permission: "tasks.view",
        },
        {
          title: "Exports",
          url: "/exports",
          icon: Download,
          permission: "exports.view",
        },
      ],
    },
    {
      label: "System",
      items: [
        { title: "Roles & Permissions", url: "/roles", icon: ShieldCheck, permission: "roles.view" },
        { title: "Audit Log", url: "/audit-log", icon: ScrollText, permission: "audit-log.view" },
        { title: "Sessions", url: "/sessions", icon: MonitorSmartphone, permission: "sessions.view" },
        { title: "Notifications", url: "/notifications", icon: Bell, permission: "notifications.view" },
        {
          title: "API Keys",
          url: "/api-keys",
          icon: KeyRound,
          permission: "api-keys.view",
          feature: "apiKeys",
        },
        {
          title: "Webhooks",
          url: "/webhooks",
          icon: Webhook,
          permission: "webhooks.view",
          feature: "webhooks",
        },
        {
          title: "Components",
          url: "/components",
          icon: Shapes,
          permission: "components.view",
          feature: "componentsDemo",
        },
        {
          title: "Form Builder",
          url: "/form-builder",
          icon: FormInput,
          permission: "form-builder.view",
        },
        {
          title: "Settings",
          url: "/settings",
          icon: Settings,
          permission: "settings.view",
        },
        {
          title: "Setup",
          url: "/setup",
          icon: ListChecks,
          permission: "setup.view",
        },
        { title: "Help", url: "/help", icon: CircleHelp, permission: "help.view", feature: "help" },
      ],
    },
    {
      label: "Pages",
      items: [
        { title: "Starter", url: "/starter", icon: FilePlus2 },
        { title: "Error 500", url: "/500", icon: AlertTriangle },
        { title: "Coming Soon", url: "/coming-soon", icon: Rocket },
      ],
    },
  ],
};

/** Routes that live outside the sidebar nav but still need a breadcrumb. */
const ROUTE_TITLES: Record<string, string> = {
  "/profile": "Profile",
  "/500": "Server error",
};

/** Breadcrumb for the topbar: Home / current page, resolved from the nav
    config so there is one source of truth for page titles. */
export function getBreadcrumbs(
  pathname: string,
): { label: string; url?: string }[] {
  const known = ROUTE_TITLES[pathname];
  if (known) return [{ label: "Home", url: "/dashboard" }, { label: known }];
  for (const group of appConfig.nav) {
    const item = group.items.find((entry) => entry.url === pathname);
    if (item)
      return [{ label: "Home", url: "/dashboard" }, { label: item.title }];
  }
  /* Any other path inside the shell is the catch-all route: the page does
     not exist, so say so instead of title-casing the unknown URL slug. */
  return [{ label: "Home", url: "/dashboard" }, { label: "Page not found" }];
}
