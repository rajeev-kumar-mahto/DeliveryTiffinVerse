import { useEffect, useRef } from "react";

/**
 * The full shortcut list, in one place. ShortcutsModal and HelpPage both
 * render this table, so adding a shortcut here updates both.
 */
export interface ShortcutDef {
  keys: string;
  action: string;
}

export const SHORTCUTS: ShortcutDef[] = [
  { keys: "Ctrl/⌘ K", action: "Open the command palette" },
  { keys: "Ctrl/⌘ Shift L", action: "Sign out (works even with a modal open)" },
  { keys: "?", action: "Open this shortcuts list" },
  { keys: "g then d", action: "Go to Dashboard" },
  { keys: "g then u", action: "Go to Users" },
  { keys: "g then p", action: "Go to Products" },
  { keys: "g then e", action: "Go to Email" },
  { keys: "g then m", action: "Go to Messages" },
  { keys: "g then f", action: "Go to Files" },
  { keys: "g then c", action: "Go to Components" },
  { keys: "g then s", action: "Go to Settings" },
  { keys: "g then b", action: "Go to Broadcast" },
  { keys: "g then r", action: "Go to Reports" },
  { keys: "Esc", action: "Close modals, drawers and the palette" },
  { keys: "/", action: "Focus the table search" },
  { keys: "n", action: "New user / product (on pages that have one)" },
  { keys: "c", action: "Compose email (on Email)" },
  { keys: "j / k", action: "Next / previous email (on Email)" },
  { keys: "e", action: "Archive selected email (on Email)" },
  { keys: "#", action: "Delete selected email (on Email)" },
  { keys: "u", action: "Mark selected email read / unread (on Email)" },
  { keys: "r", action: "Reply to selected email (on Email)" },
  { keys: "x", action: "Select selected email (on Email)" },
];

/** Second key of a `g` sequence → route. */
export const NAV_SEQUENCES: Record<string, string> = {
  d: "/dashboard",
  u: "/users",
  p: "/products",
  e: "/email",
  m: "/messages",
  f: "/files",
  c: "/components",
  s: "/settings",
  b: "/broadcast",
  r: "/reports",
};

/** How long after `g` the second key still counts as a sequence. */
const SEQUENCE_WINDOW_MS = 1000;

export interface UseShortcutsOptions {
  onOpenPalette: () => void;
  onOpenShortcuts: () => void;
  onNavigate: (path: string) => void;
  onNew: () => void;
  onSignOut?: () => void;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

/**
 * Is a modal or drawer open? Note the codebase's Modal and CommandPalette
 * render `modal d-block` (no `show` class), so the selector covers that too;
 * FilterSheet renders `offcanvas … show`.
 */
function isOverlayOpen(): boolean {
  return (
    document.querySelector(".modal.show, .modal.d-block, .offcanvas.show") !==
    null
  );
}

/**
 * One window keydown listener for every global shortcut. Esc is NOT handled
 * here — the palette, modals and drawers close themselves on Esc.
 */
export function useShortcuts(options: UseShortcutsOptions): void {
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const pendingGAt = useRef<number | null>(null);
  const pendingTimer = useRef<number | null>(null);

  useEffect(() => {
    const clearPending = () => {
      pendingGAt.current = null;
      if (pendingTimer.current !== null) {
        window.clearTimeout(pendingTimer.current);
        pendingTimer.current = null;
      }
    };
    const armPending = () => {
      pendingGAt.current = Date.now();
      if (pendingTimer.current !== null)
        window.clearTimeout(pendingTimer.current);
      pendingTimer.current = window.setTimeout(
        clearPending,
        SEQUENCE_WINDOW_MS,
      );
    };

    const onKeyDown = (event: KeyboardEvent) => {
      // Command palette: works everywhere, even while typing.
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        clearPending();
        optionsRef.current.onOpenPalette();
        return;
      }
      // Sign out: works everywhere, even while typing in a form or with a
      // modal open — the sign-out buttons sit behind the modal backdrop, so
      // without this there is no way to reach sign-out from a dirty form.
      if (
        (event.metaKey || event.ctrlKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === "l"
      ) {
        event.preventDefault();
        clearPending();
        optionsRef.current.onSignOut?.();
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) {
        clearPending();
        return;
      }
      const key = event.key;
      if (pendingGAt.current !== null) {
        const withinWindow =
          Date.now() - pendingGAt.current <= SEQUENCE_WINDOW_MS;
        const path = NAV_SEQUENCES[key.toLowerCase()];
        clearPending();
        if (withinWindow && path) {
          event.preventDefault();
          optionsRef.current.onNavigate(path);
        }
        return;
      }
      if (key === "?") {
        // Still works while a modal/drawer is open (typing guard above applies).
        optionsRef.current.onOpenShortcuts();
        return;
      }
      if (key === "/") {
        event.preventDefault();
        const search =
          document.querySelector<HTMLInputElement>(
            "input[data-table-search]",
          ) ?? document.querySelector<HTMLInputElement>("main input");
        search?.focus();
        return;
      }
      if (isOverlayOpen()) return;
      if (key === "g") {
        armPending();
        return;
      }
      if (key === "n") {
        optionsRef.current.onNew();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearPending();
    };
  }, []);
}
