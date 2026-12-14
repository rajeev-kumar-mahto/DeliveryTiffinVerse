import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Activity,
  CircleHelp,
  Keyboard,
  LogOut,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Sun,
  User,
} from "lucide-react";
import clsx from "clsx";
import { appConfig, getBreadcrumbs } from "@/config/app";
import { useAuthStore } from "@/lib/store/auth";
import { useUiStore } from "@/lib/store/ui";
import { useBrandingStore } from "@/lib/store/branding";
import { resolveTheme } from "@/lib/theme";
import { initials } from "@/lib/utils/format";
import { Toasts } from "@/components/ui/Toasts";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { ShortcutsModal } from "@/components/ui/ShortcutsModal";
import { useShortcuts } from "@/lib/useShortcuts";
import { NotificationCentre } from "@/components/ui/NotificationCentre";
import { FloatingChatWidget } from "@/features/messages/FloatingChatWidget";
import {
  BroadcastAlertHost,
  BroadcastBannerHost,
} from "@/features/broadcast/BroadcastAlertHost";
import { OfflineIndicator } from "@/components/ui/OfflineIndicator";
import { InstallBanner } from "@/components/ui/InstallBanner";
import { ThemePicker } from "@/components/ui/ThemePicker";
import { LogoMark } from "@/components/ui/LogoMark";
import { RoleSwitcherMenu } from "@/components/layout/RoleSwitcher";
import { PageTransition } from "@/components/ui/motion";
import { RouteProgressBar } from "@/components/ui/ProgressBar";
import { ConfirmModal, Modal } from "@/components/ui/Modal";

function Sidebar({ onSignOut }: { onSignOut: () => void }) {
  const user = useAuthStore((state) => state.user);
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const brandName = useBrandingStore((state) => state.appName);
  return (
    <aside
      className="asb-sidebar d-flex flex-column"
      aria-label="Main navigation"
    >
      <div className="d-flex align-items-center">
        <Link
          className="brand d-flex align-items-center gap-2 flex-grow-1 text-decoration-none"
          to="/dashboard"
          aria-label={brandName}
        >
          <LogoMark size={32} />
          <span className="brand-text">{brandName}</span>
        </Link>
      </div>
      <nav className="flex-grow-1 overflow-auto pb-3">
        {appConfig.nav.map((group) => {
          const items = group.items.filter(
            (item) => !item.permission || hasPermission(item.permission),
          );
          if (items.length === 0) return null;
          return (
            <div key={group.label}>
              <div className="sidebar-heading">{group.label}</div>
              <ul className="nav flex-column">
                {items.map((item) => (
                  <li className="nav-item" key={item.url}>
                    <NavLink
                      to={item.url}
                      className={({ isActive }) =>
                        clsx(
                          "nav-link d-flex align-items-center gap-2",
                          isActive && "active",
                        )
                      }
                      title={collapsed ? item.title : undefined}
                    >
                      <item.icon size={18} />
                      <span className="nav-label">{item.title}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>
      {user && (
        <div className="asb-user-card">
          <div className="asb-user-row p-3 d-flex align-items-center gap-2">
            <span className="asb-avatar bg-primary" title={user.name}>
              {initials(user.name)}
            </span>
            <span className="nav-label small text-truncate flex-grow-1">
              <span className="d-block fw-semibold">{user.name}</span>
              <span className="text-muted small">{user.activeRole ?? user.roles.join(", ")}</span>
            </span>
            <button
              type="button"
              className="asb-sidebar-logout btn btn-sm btn-link text-danger text-decoration-none p-1 flex-shrink-0"
              aria-label="Logout"
              title="Logout"
              onClick={onSignOut}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}

function Topbar({
  onOpenPalette,
  onOpenShortcuts,
  onSignOut,
}: {
  onOpenPalette: (query?: string) => void;
  onOpenShortcuts: () => void;
  onSignOut: () => void;
}) {
  const user = useAuthStore((state) => state.user);
  const theme = useUiStore((state) => state.theme);
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const setSidebarOpenMobile = useUiStore(
    (state) => state.setSidebarOpenMobile,
  );
  const [themeOpen, setThemeOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [topSearch, setTopSearch] = useState("");
  const avatarBtnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!avatarOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAvatarOpen(false);
        avatarBtnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [avatarOpen]);
  const closeAvatarMenu = () => {
    setAvatarOpen(false);
    avatarBtnRef.current?.focus();
  };
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const crumbs = getBreadcrumbs(location.pathname);
  const onToggleSidebar = () => {
    if (window.innerWidth < 992) setSidebarOpenMobile(true);
    else toggleSidebar();
  };
  const menuItems = [
    { label: t("nav.profile"), icon: User, to: "/profile" },
    { label: t("nav.settings"), icon: Settings, to: "/settings" },
    { label: "My activity", icon: Activity, to: "/audit-log" },
    { label: t("nav.help"), icon: CircleHelp, to: "/help" },
  ];
  return (
    <header className="asb-topbar">
      <div className="d-flex flex-wrap align-items-center gap-1 gap-md-2 px-3 py-2">
        <button
          type="button"
          className="btn asb-icon-btn"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={onToggleSidebar}
        >
          {collapsed ? (
            <PanelLeftOpen size={20} />
          ) : (
            <PanelLeftClose size={20} />
          )}
        </button>
        <nav
          aria-label="breadcrumb"
          className="d-none d-sm-flex align-items-center min-w-0 flex-grow-1"
        >
          <ol className="breadcrumb mb-0 text-nowrap overflow-hidden">
            {crumbs.map((crumb, index) => (
              <li
                key={crumb.label}
                className={clsx(
                  "breadcrumb-item text-truncate",
                  index === crumbs.length - 1 && "active",
                )}
                aria-current={index === crumbs.length - 1 ? "page" : undefined}
              >
                {crumb.url ? (
                  <Link to={crumb.url}>{crumb.label}</Link>
                ) : (
                  crumb.label
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div
          className="btn asb-icon-btn asb-search-btn d-flex align-items-center gap-2 text-muted"
          role="button"
          aria-label="Search (Ctrl+K)"
          onClick={() => onOpenPalette()}
        >
          <Search size={16} />
          <input
            className="d-none d-md-inline border-0 bg-transparent p-0 small"
            style={{ width: 120, outline: "none", color: "inherit" }}
            placeholder="Search…"
            aria-label="Search pages and actions — typing opens the command palette"
            value={topSearch}
            onClick={(event) => event.stopPropagation()}
            onChange={(event) => {
              const value = event.target.value;
              setTopSearch("");
              onOpenPalette(value);
            }}
          />
          <kbd className="d-none d-md-inline small">Ctrl K</kbd>
        </div>
        <div className="ms-auto d-flex align-items-center gap-2">
          <OfflineIndicator />
          <NotificationCentre />
          <button
            type="button"
            className="btn asb-icon-btn d-none d-md-inline-flex"
            aria-label="Theme and appearance"
            onClick={() => setThemeOpen(true)}
          >
            <Palette size={18} />
          </button>
          <button
            type="button"
            className="btn asb-icon-btn d-none d-md-inline-flex"
            aria-label="Keyboard shortcuts"
            onClick={onOpenShortcuts}
          >
            <Keyboard size={18} />
          </button>
          <button
            type="button"
            className="btn asb-icon-btn"
            aria-label="Toggle theme"
            onClick={toggleTheme}
          >
            {resolveTheme(theme) === "light" ? (
              <Moon size={18} />
            ) : (
              <Sun size={18} />
            )}
          </button>
          <div className="dropdown d-flex align-items-center gap-2">
            <button
              type="button"
              ref={avatarBtnRef}
              className="btn asb-icon-btn asb-avatar-btn p-0"
              aria-expanded={avatarOpen}
              aria-label="Account menu"
              onClick={() => setAvatarOpen((v) => !v)}
            >
              <span className="asb-avatar bg-primary">
                {initials(user?.name ?? "?")}
              </span>
            </button>
            {avatarOpen && (
              <>
                <div
                  className="position-fixed top-0 start-0 w-100 h-100"
                  style={{ zIndex: 1040 }}
                  onClick={() => setAvatarOpen(false)}
                  aria-hidden="true"
                />
                <ul
                  className="dropdown-menu show end-0"
                  style={{
                    width: 280,
                    maxWidth: "calc(100vw - 1.5rem)",
                    right: 0,
                    left: "auto",
                    zIndex: 1050,
                    position: "absolute",
                  }}
                >
                  <li>
                    <div className="px-3 py-3 d-flex align-items-center gap-3 border-bottom">
                      <span className="asb-avatar asb-avatar-lg bg-primary flex-shrink-0">
                        {initials(user?.name ?? "?")}
                      </span>
                      <span className="min-w-0">
                        <span className="d-block fw-semibold text-truncate">
                          {user?.name}
                        </span>
                        <span className="d-block text-muted small text-truncate">
                          {user?.email}
                        </span>
                        <span className="badge text-bg-primary mt-1">
                          {user?.activeRole ?? user?.roles.join(", ")}
                        </span>
                      </span>
                    </div>
                  </li>
                  <li className="d-md-none">
                    <button
                      type="button"
                      className="dropdown-item d-flex align-items-center gap-2"
                      onClick={() => {
                        setAvatarOpen(false);
                        setThemeOpen(true);
                      }}
                    >
                      <Palette size={16} /> Theme and appearance
                    </button>
                  </li>
                  {menuItems.map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        className="dropdown-item d-flex align-items-center gap-2"
                        onClick={() => {
                          setAvatarOpen(false);
                          navigate(item.to);
                        }}
                      >
                        <item.icon size={16} /> {item.label}
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      className="dropdown-item d-flex align-items-center gap-2"
                      onClick={() => {
                        setAvatarOpen(false);
                        toggleTheme();
                      }}
                    >
                      {resolveTheme(theme) === "light" ? (
                        <Moon size={16} />
                      ) : (
                        <Sun size={16} />
                      )}{" "}
                      {resolveTheme(theme) === "light"
                        ? "Dark theme"
                        : "Light theme"}
                    </button>
                  </li>
                  <RoleSwitcherMenu onAfterSwitch={closeAvatarMenu} />
                  <li>
                    <hr className="dropdown-divider" />
                  </li>
                  <li>
                    <button
                      type="button"
                      className="dropdown-item d-flex align-items-center gap-2 text-danger"
                      onClick={() => {
                        setAvatarOpen(false);
                        onSignOut();
                      }}
                    >
                      <LogOut size={16} /> Sign out
                    </button>
                  </li>
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
      <Modal
        open={themeOpen}
        title="Appearance"
        onClose={() => setThemeOpen(false)}
        size="lg"
      >
        <ThemePicker />
        <p className="text-muted small mt-3 mb-0">
          Theme, palette, font and density persist in this browser. Full
          settings live on the Settings page.
        </p>
      </Modal>
    </header>
  );
}

export function AppShell() {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const mobileOpen = useUiStore((state) => state.sidebarOpenMobile);
  const setSidebarOpenMobile = useUiStore(
    (state) => state.setSidebarOpenMobile,
  );
  const formDirty = useUiStore((state) => state.formDirty);
  const setFormDirty = useUiStore((state) => state.setFormDirty);
  const logout = useAuthStore((state) => state.logout);
  const brandName = useBrandingStore((state) => state.appName);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  /* Thin top progress bar on every route change (indeterminate, 400ms min
     so it is visible but never lingers). */
  const [navigating, setNavigating] = useState(false);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setNavigating(true);
    const timer = window.setTimeout(() => setNavigating(false), 400);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);
  useEffect(() => {
    setSidebarOpenMobile(false);
  }, [location.pathname, setSidebarOpenMobile]);
  const openPalette = (query = "") => {
    setPaletteQuery(query);
    setPaletteOpen(true);
  };
  const closePalette = () => {
    setPaletteOpen(false);
    setPaletteQuery("");
  };
  useShortcuts({
    onOpenPalette: () => {
      if (paletteOpen) closePalette();
      else openPalette();
    },
    onOpenShortcuts: () => setShortcutsOpen(true),
    onNavigate: (path) => navigate(path),
    onNew: () => window.dispatchEvent(new CustomEvent("asb:new")),
    onSignOut: () => requestSignOut(),
  });

  /* Dev-only: warm the Components chunk while idle, so the first visit does
     not sit on the route skeleton for seconds while Vite transforms the
     81-demo module (demos.tsx + tiptap/apexcharts/fullcalendar/leaflet).
     Production loads one prebuilt chunk, so no prefetch is needed there. */
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    let cancelled = false;
    const prefetch = () => {
      if (!cancelled)
        void import("@/features/components/ComponentsPage").catch(() => {});
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(prefetch, { timeout: 5000 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const timer = window.setTimeout(prefetch, 3000);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const doSignOut = () => {
    setFormDirty(false);
    logout();
    navigate("/login");
  };
  const requestSignOut = () => {
    if (formDirty) setConfirmSignOut(true);
    else doSignOut();
  };

  return (
    <div
      className={clsx(
        "asb-wrapper",
        collapsed && "collapsed",
        mobileOpen && "mobile-open",
      )}
    >
      {navigating && <RouteProgressBar />}
      <a href="#main-content" className="asb-skip-link">
        Skip to main content
      </a>
      <Sidebar onSignOut={requestSignOut} />
      {mobileOpen && (
        <div
          className="modal-backdrop fade show d-lg-none"
          onClick={() => setSidebarOpenMobile(false)}
          aria-hidden="true"
        />
      )}
      <div className="asb-main">
        <Topbar
          onOpenPalette={openPalette}
          onOpenShortcuts={() => setShortcutsOpen(true)}
          onSignOut={requestSignOut}
        />
        <main className="asb-content" id="main-content" tabIndex={-1}>
          <BroadcastBannerHost />
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </main>
        <footer className="border-top py-3 px-3">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 small text-muted">
            <span>
              © {new Date().getFullYear()} {brandName}. All rights reserved.
            </span>
            <span className="d-flex gap-3">
              {appConfig.footer.links.map((link) => (
                <Link
                  key={link.url}
                  to={link.url}
                  className="text-muted text-decoration-none"
                >
                  {link.label}
                </Link>
              ))}
            </span>
          </div>
        </footer>
      </div>
      <Toasts />
      <BroadcastAlertHost />
      <FloatingChatWidget />
      <CommandPalette
        open={paletteOpen}
        initialQuery={paletteQuery}
        onClose={closePalette}
      />
      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
      <InstallBanner />
      <ConfirmModal
        open={confirmSignOut}
        elevated
        title="Sign out with unsaved changes?"
        message="You have unsaved changes in an open form. Sign out now and lose them?"
        confirmLabel="Sign out anyway"
        onClose={() => setConfirmSignOut(false)}
        onConfirm={() => {
          setConfirmSignOut(false);
          doSignOut();
        }}
      />
    </div>
  );
}
