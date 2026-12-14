import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Command, Moon, Search, Sun, User } from "lucide-react";
import { appConfig } from "@/config/app";
import { useAuthStore } from "@/lib/store/auth";
import { useUiStore } from "@/lib/store/ui";
import { resolveTheme } from "@/lib/theme";

export interface PaletteAction {
  id: string;
  label: string;
  hint: string;
  run: () => void;
}

export function CommandPalette({
  open,
  initialQuery = "",
  onClose,
}: {
  open: boolean;
  /** Query to prefill when the palette opens (e.g. typed in the topbar). */
  initialQuery?: string;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const theme = useUiStore((state) => state.theme);
  const hasPermission = useAuthStore((state) => state.hasPermission);

  const actions = useMemo<PaletteAction[]>(
    () =>
      [
        ...appConfig.nav.flatMap((group) =>
          group.items
            .filter(
              (item) => !item.permission || hasPermission(item.permission),
            )
            .map((item) => ({
              id: `nav-${item.url}`,
              label: `Go to ${item.title}`,
              hint: item.url,
              run: () => navigate(item.url),
            })),
        ),
        {
          id: "profile",
          label: "Go to Profile",
          hint: "/profile",
          run: () => navigate("/profile"),
        },
        {
          id: "theme",
          label: `Switch to ${resolveTheme(theme) === "light" ? "dark" : "light"} mode`,
          hint: "Theme",
          run: toggleTheme,
        },
        {
          id: "logout",
          label: "Sign out",
          hint: "Auth",
          run: () => {
            logout();
            navigate("/login");
          },
        },
      ].filter(Boolean),
    [navigate, logout, toggleTheme, theme, hasPermission],
  );
  const filtered = actions.filter((action) =>
    action.label.toLowerCase().includes(query.toLowerCase()),
  );
  const run = (action: PaletteAction) => {
    onClose();
    setQuery("");
    action.run();
  };

  const [prevOpen, setPrevOpen] = useState(open);
  if (open && !prevOpen) {
    setPrevOpen(true);
    setQuery(initialQuery);
    setSelected(0);
  }
  if (!open && prevOpen) setPrevOpen(false);

  if (!open) return null;
  return (
    <div
      className="modal d-block"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div
        className="modal-dialog"
        role="document"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-content">
          <div className="modal-body p-0">
            <div className="d-flex align-items-center gap-2 px-3 py-2 border-bottom">
              <Search size={18} className="text-muted" />
              <input
                className="form-control border-0 flex-grow-1"
                style={{ boxShadow: "none" }}
                placeholder="Search pages and actions…"
                value={query}
                autoFocus
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSelected(0);
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setSelected((s) => Math.min(s + 1, filtered.length - 1));
                  } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setSelected((s) => Math.max(s - 1, 0));
                  } else if (event.key === "Enter" && filtered[selected]) {
                    run(filtered[selected]!);
                  } else if (event.key === "Escape") {
                    onClose();
                  }
                }}
                aria-label="Search pages and actions"
              />
              <kbd className="text-muted small">esc</kbd>
            </div>
            <div
              className="list-group list-group-flush"
              style={{ maxHeight: 320, overflowY: "auto" }}
            >
              {filtered.length === 0 && (
                <div className="p-3 text-muted small">No matching actions.</div>
              )}
              {filtered.map((action, index) => (
                <button
                  key={action.id}
                  type="button"
                  className={`list-group-item list-group-item-action d-flex justify-content-between ${index === selected ? "active" : ""}`}
                  onMouseEnter={() => setSelected(index)}
                  onClick={() => run(action)}
                >
                  <span className="d-flex align-items-center gap-2">
                    <Command size={15} />
                    {action.label}
                  </span>
                  <span className="text-muted small">{action.hint}</span>
                </button>
              ))}
            </div>
            <div className="px-3 py-2 border-top text-muted small d-flex gap-3">
              <span className="d-flex align-items-center gap-1">
                <Moon size={13} /> <Sun size={13} /> theme
              </span>
              <span className="d-flex align-items-center gap-1">
                <User size={13} /> profile
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </div>
  );
}
