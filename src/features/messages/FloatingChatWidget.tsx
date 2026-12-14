import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare, Minus, X } from "lucide-react";
import { chatMock } from "@/mocks/chatApi";
import { formatCount } from "@/lib/utils/format";
import {
  ChatStyles,
  ConversationList,
} from "@/features/messages/ConversationList";
import { ChatThread } from "@/features/messages/ChatThread";

/**
 * Floating chat bubble on every app page (mounted in AppShell, which is
 * app-only, so it never appears on auth pages). Opens a ~380px panel with
 * the SAME inbox list + thread as /messages — no duplicated list/thread
 * code. Full-screen sheet on mobile, and on mobile the bubble stays
 * hidden until the user has scrolled a little, like Olavc's widget.
 * The bubble also hides near the bottom of a page, and while a link or
 * button sits under its circle, so it never covers bottom-right content
 * (Dashboard Recent activity "View all").
 * Fixed position, z-index 1040: above page content, below modals/toasts.
 * Hidden on /messages itself — the full page is already there.
 */
export function FloatingChatWidget() {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [pastScroll, setPastScroll] = useState(false);
  const [nearBottom, setNearBottom] = useState(false);
  // True while an interactive element (link/button/…) sits under the
  // bubble's circle — the bubble would cover it.
  const [covered, setCovered] = useState(false);
  const location = useLocation();

  const { data: conversations } = useQuery({
    queryKey: ["conversations", ""],
    queryFn: () => chatMock.conversations(""),
  });
  const totalUnread = (conversations ?? []).reduce(
    (sum, c) => sum + (c.archived ? 0 : c.unread),
    0,
  );

  useEffect(() => {
    const update = () => {
      setPastScroll(window.scrollY > 120);
      // Hide the bubble near the bottom of a page: the fixed button sits
      // in the bottom-right corner and covers bottom-right content as it
      // scrolls through — on the Dashboard it covered the Recent activity
      // "View all" link. 120px covers the bubble (52px + 16px offset)
      // plus the scroll band where a card header passes through it.
      const remaining =
        document.documentElement.scrollHeight -
        (window.scrollY + window.innerHeight);
      setNearBottom(remaining <= 120);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // The near-bottom hide alone does not cover the real case: a card
  // header passes through the bubble's corner mid-scroll (Dashboard
  // "View all" was covered for scrollY 425–500 at 1440x900, far above
  // the page bottom). So also probe what sits under the bubble's circle
  // and hide it while it would cover a link, button or field.
  // elementsFromPoint skips the widget itself; the points stay inside
  // the 52px circle (centre ±16px), so the rounded corners never count.
  useEffect(() => {
    let raf = 0;
    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (open) {
          setCovered(false);
          return;
        }
        const cx = window.innerWidth - 16 - 26;
        const cy = window.innerHeight - 16 - 26;
        // 3x3 grid (±16px, corners 22.6px from centre) plus the four
        // axis points at ±23px, so even a few px of link under the
        // circle's top edge are caught. All points stay inside the 52px
        // circle (radius 26px), so the rounded corners never count.
        const points: [number, number][] = [];
        for (const dx of [-16, 0, 16])
          for (const dy of [-16, 0, 16]) points.push([cx + dx, cy + dy]);
        points.push([cx - 23, cy], [cx + 23, cy], [cx, cy - 23], [cx, cy + 23]);
        let hit = false;
        for (const [x, y] of points) {
          const under = document
            .elementsFromPoint(x, y)
            .find((el) => !el.closest(".asb-chat-widget"));
          const target = under?.closest(
            'a, button, [role="button"], input, select, textarea, [tabindex]',
          );
          if (target) {
            hit = true;
            break;
          }
        }
        setCovered(hit);
      });
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    // Layout settles after data/charts load; re-check once it has.
    const timer = window.setTimeout(check, 800);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [location.pathname, open]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);

  // Close the panel on navigation (e.g. after "Open full inbox").
  useEffect(() => {
    setOpen(false);
    setSelectedId("");
  }, [location.pathname]);

  if (location.pathname === "/messages") return null;
  // On small screens the bubble waits until the user has scrolled past
  // the top of the page; on desktop it is always there. Near the bottom
  // of a page, or while it would cover a link/button, it hides entirely
  // (unless the panel is open) so it never covers bottom-right content.
  const isMobile =
    typeof window !== "undefined" && window.innerWidth < 768;
  if (isMobile && !pastScroll && !open) return null;
  if ((nearBottom || covered) && !open) return null;

  return (
    <div className="asb-chat-widget">
      <ChatStyles />
      {open && (
        <div
          className="asb-chat-widget-panel card shadow"
          role="dialog"
          aria-label="Chat"
        >
          <div className="d-flex align-items-center gap-2 px-3 py-2 border-bottom flex-shrink-0">
            <MessageSquare size={17} className="text-primary flex-shrink-0" />
            <strong className="flex-grow-1 min-w-0 text-truncate">
              Messages
            </strong>
            <Link
              to="/messages"
              className="small text-decoration-none flex-shrink-0"
              onClick={() => setOpen(false)}
            >
              Open full inbox
            </Link>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary flex-shrink-0"
              aria-label="Minimise chat"
              title="Minimise chat"
              onClick={() => setOpen(false)}
            >
              <Minus size={15} />
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary flex-shrink-0"
              aria-label="Close chat"
              title="Close chat"
              onClick={() => {
                setOpen(false);
                setSelectedId("");
              }}
            >
              <X size={15} />
            </button>
          </div>
          <div className="d-flex flex-column flex-grow-1 min-h-0">
            {selectedId ? (
              <ChatThread
                conversationId={selectedId}
                onBack={() => setSelectedId("")}
                compact
              />
            ) : (
              <ConversationList
                activeId={selectedId}
                onSelect={setSelectedId}
                compact
              />
            )}
          </div>
        </div>
      )}
      {!open && (
        <button
          type="button"
          className="btn btn-primary rounded-circle shadow d-inline-flex align-items-center justify-content-center position-relative"
          style={{ width: 52, height: 52 }}
          aria-label={
            totalUnread > 0
              ? `Open chat, ${totalUnread} unread messages`
              : "Open chat"
          }
          title="Chat"
          onClick={() => setOpen(true)}
        >
          <MessageSquare size={22} />
          {totalUnread > 0 && (
            <span
              className="badge text-bg-danger rounded-pill position-absolute"
              style={{ top: -4, right: -4 }}
            >
              {formatCount(totalUnread)}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
