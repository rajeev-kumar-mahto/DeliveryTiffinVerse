import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Archive,
  CheckCheck,
  MessageSquare,
  MoreHorizontal,
  Pin,
  Volume2,
  VolumeX,
} from "lucide-react";
import clsx from "clsx";
import { format } from "date-fns";
import {
  chatMock,
  type Conversation,
  type ConversationStatus,
} from "@/mocks/chatApi";
import { Button, EmptyState } from "@/components/ui/primitives";
import { SearchInput } from "@/components/ui/forms";
import { formatCount } from "@/lib/utils/format";
import { useConversationActions } from "@/features/messages/useConversationActions";

/** Shared chat CSS — rendered once by the Messages page and once by the
  floating widget, whichever mounts first. */
export function ChatStyles() {
  return (
    <style>{`
      .asb-chat { display: flex; height: calc(100dvh - 6rem); min-height: 480px; background: var(--bs-body-bg); border: 1px solid var(--bs-border-color); border-radius: 0.5rem; overflow: hidden; }
      .asb-chat-list { width: 320px; flex-shrink: 0; min-width: 0; border-right: 1px solid var(--bs-border-color); display: flex; flex-direction: column; min-height: 0; }
      /* Focus mode: the list (and details) hide so only the thread shows. */
      .asb-chat-list--focus-hidden { display: none; }
      @media (min-width: 1200px) { .asb-chat-list { width: 340px; } }
      .asb-chat-list-scroll { flex: 1; overflow-y: auto; min-height: 0; }
      .asb-chat-thread { flex: 1; min-width: 0; display: flex; flex-direction: column; min-height: 0; }
      .asb-chat-thread-scroll { flex: 1; overflow-y: auto; min-height: 0; }
      /* Top fade: a bubble scrolled half out of view used to slice
         mid-glyph flush against the context header, which read as the
         quoted opener being covered. The sticky strip fades content out
         over the top 1rem instead, so the header always reads cleanly. */
      .asb-chat-scroll-fade { position: sticky; top: 0; z-index: 2; height: 1rem; margin: -1rem -1rem 0; background: linear-gradient(to bottom, var(--bs-body-bg), transparent); pointer-events: none; }
      /* Reaction chip: pulled up onto the bubble's bottom edge and
         indented to the bubble's text inset, so it reads as attached to
         its bubble and never drifts to the panel edge. */
      .asb-reaction-chip { position: relative; z-index: 1; margin-top: -0.5rem; margin-left: 1rem; align-self: flex-start; }
      .asb-reaction-chip--mine { margin-left: 0; margin-right: 1rem; align-self: flex-end; }
      .asb-chat-details { width: 280px; flex-shrink: 0; min-width: 0; border-left: 1px solid var(--bs-border-color); overflow-y: auto; min-height: 0; }
      @media (max-width: 767.98px) {
        .asb-chat-list { width: 100%; border-right: 0; }
        .asb-chat-list--hidden-mobile { display: none; }
        .asb-chat-thread--hidden-mobile { display: none; }
      }
      .asb-chat-row { display: flex; gap: 0.625rem; width: 100%; text-align: left; padding: 0.625rem 0.75rem; border: 0; border-bottom: 1px solid var(--bs-border-color); background: transparent; color: var(--bs-body-color); }
      .asb-chat-row:hover { background: var(--bs-tertiary-bg); }
      .asb-chat-row--active { background: var(--bs-tertiary-bg); box-shadow: inset 3px 0 0 var(--tblr-primary); }
      .asb-chat-row-icon { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 0.5rem; flex-shrink: 0; }
      .asb-chat-row-menu { opacity: 0; transition: opacity 200ms ease; }
      .asb-chat-row-wrap:hover .asb-chat-row-menu, .asb-chat-row-wrap:focus-within .asb-chat-row-menu { opacity: 1; }
      .asb-chat-menu { position: absolute; right: 0.5rem; top: 2.5rem; z-index: 30; min-width: 190px; }
      .asb-chat-menu-item { display: flex; align-items: center; gap: 0.5rem; width: 100%; padding: 0.375rem 0.5rem; border: 0; background: transparent; border-radius: 0.375rem; color: var(--bs-body-color); font-size: 0.875rem; text-align: left; }
      .asb-chat-menu-item:hover { background: var(--bs-tertiary-bg); }
      .msg-actions { opacity: 0; transition: opacity 200ms ease; }
      .msg-bubble:hover .msg-actions, .msg-bubble:focus-within .msg-actions { opacity: 1; }
      @media (hover: none) { .msg-actions, .asb-chat-row-menu { opacity: 1; } }
      .asb-typing-dot { animation: asb-typing-bounce 1.2s ease-in-out infinite; display: inline-block; }
      .asb-typing-dot:nth-child(2) { animation-delay: 0.15s; }
      .asb-typing-dot:nth-child(3) { animation-delay: 0.3s; }
      @keyframes asb-typing-bounce { 0%, 60%, 100% { transform: translateY(0); opacity: 0.4; } 30% { transform: translateY(-3px); opacity: 1; } }
      .asb-chat mark { background: rgb(var(--tblr-primary-rgb) / 0.22); color: inherit; border-radius: 0.2rem; padding: 0 0.1rem; }
      @media (prefers-reduced-motion: reduce) { .msg-actions, .asb-chat-row-menu, .asb-typing-dot { animation: none; transition: none; } }
      .asb-chat-widget { position: fixed; right: 1rem; bottom: 1rem; z-index: 1040; display: flex; flex-direction: column; align-items: flex-end; gap: 0.5rem; }
      .asb-chat-widget-panel { width: 380px; max-width: calc(100vw - 2rem); height: 540px; max-height: calc(100dvh - 2rem); display: flex; flex-direction: column; overflow: hidden; }
      @media (max-width: 575.98px) {
        .asb-chat-widget-panel { position: fixed; inset: 0; width: 100%; max-width: 100%; height: 100dvh; max-height: 100dvh; border-radius: 0 !important; }
      }
    `}</style>
  );
}

/** Olavc-style introduction status, in this starter's terms: an active
  conversation is an accepted introduction, "requested" is still awaiting
  your answer, "rejected" was declined. Every row carries one. */
export function ConversationStatusBadge({
  status,
}: {
  status?: ConversationStatus;
}) {
  if (status === "requested") {
    return (
      <span className="badge text-bg-warning-subtle text-warning-emphasis flex-shrink-0">
        Awaiting
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="badge text-bg-secondary-subtle text-secondary-emphasis flex-shrink-0">
        Rejected
      </span>
    );
  }
  return (
    <span className="badge text-bg-primary-subtle text-primary-emphasis flex-shrink-0">
      Accepted
    </span>
  );
}

function startOfDay(value: Date): number {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
}

function listTime(iso: string): string {
  const date = new Date(iso);
  return startOfDay(date) === startOfDay(new Date())
    ? format(date, "HH:mm")
    : format(date, "dd MMM");
}

type ListFilter = "all" | "unread" | "online" | "archived";

/**
 * The conversation inbox list, shared by the /messages page and the
 * floating chat widget. Rows carry NO big avatars — a small MessageSquare
 * icon in a soft tint, bold name + date, truncated preview, an "about
 * what" line and a status badge.
 */
export function ConversationList({
  activeId,
  onSelect,
  compact,
}: {
  activeId: string;
  onSelect: (id: string) => void;
  compact?: boolean;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ListFilter>("all");
  const [listMenuId, setListMenuId] = useState<string | null>(null);
  const actions = useConversationActions();

  const { data: conversations } = useQuery({
    queryKey: ["conversations", search],
    queryFn: () => chatMock.conversations(search),
  });

  const counts = useMemo(() => {
    const list = conversations ?? [];
    return {
      unread: list.filter((c) => !c.archived && c.unread > 0).length,
      online: list.filter((c) => !c.archived && c.online).length,
      archived: list.filter((c) => c.archived).length,
      totalUnread: list.reduce((sum, c) => sum + (c.archived ? 0 : c.unread), 0),
    };
  }, [conversations]);

  const visibleConversations = useMemo(() => {
    const list = conversations ?? [];
    if (filter === "archived") return list.filter((c) => c.archived);
    const open = list.filter((c) => !c.archived);
    if (filter === "unread") return open.filter((c) => c.unread > 0);
    if (filter === "online") return open.filter((c) => c.online);
    return open;
  }, [conversations, filter]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setListMenuId(null);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);

  const filters: { id: ListFilter; label: string; count?: number }[] = [
    { id: "all", label: "All" },
    { id: "unread", label: "Unread", count: counts.unread },
    { id: "online", label: "Online", count: counts.online },
    { id: "archived", label: "Archived", count: counts.archived },
  ];

  return (
    <>
      <div className="p-2 border-bottom d-flex flex-column gap-2 flex-shrink-0">
        {!compact && (
          <div className="d-flex align-items-center justify-content-between px-1 pt-1">
            <h1 className="h6 mb-0">Messages</h1>
            {counts.totalUnread > 0 && (
              <span className="badge text-bg-success rounded-pill">
                {formatCount(counts.totalUnread)} unread
              </span>
            )}
          </div>
        )}
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search conversations…"
        />
        <div
          className="d-flex gap-1 flex-wrap"
          role="group"
          aria-label="Filter conversations"
        >
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              className={clsx(
                "btn btn-sm rounded-pill",
                filter === item.id ? "btn-primary" : "btn-outline-secondary",
              )}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
              {item.count !== undefined && item.count > 0
                ? ` (${item.count})`
                : ""}
            </button>
          ))}
        </div>
      </div>
      <div className="asb-chat-list-scroll">
        {visibleConversations.map((conversation: Conversation) => (
          <div
            key={conversation.id}
            className="asb-chat-row-wrap position-relative"
          >
            <button
              type="button"
              className={clsx(
                "asb-chat-row",
                activeId === conversation.id && "asb-chat-row--active",
              )}
              aria-current={
                activeId === conversation.id ? true : undefined
              }
              onClick={() => onSelect(conversation.id)}
            >
              <span
                className="asb-chat-row-icon"
                style={{
                  backgroundColor: `color-mix(in srgb, ${conversation.color} 12%, var(--bs-body-bg))`,
                  color: conversation.color,
                }}
                aria-hidden="true"
              >
                <MessageSquare size={17} />
              </span>
              <span className="flex-grow-1 min-w-0">
                <span className="d-flex justify-content-between align-items-baseline gap-2">
                  <strong className="text-truncate d-flex align-items-center gap-1 min-w-0">
                    {conversation.pinned && (
                      <Pin size={12} className="text-muted flex-shrink-0" />
                    )}
                    <span className="text-truncate">{conversation.name}</span>
                  </strong>
                  <span className="d-flex align-items-center gap-1 flex-shrink-0">
                    {conversation.muted && (
                      <span title="Muted">
                        <VolumeX size={13} className="text-muted" />
                      </span>
                    )}
                    <span className="text-muted small">
                      {listTime(conversation.lastAt)}
                    </span>
                  </span>
                </span>
                <span className="d-flex justify-content-between align-items-center gap-2">
                  <span
                    className={clsx(
                      "small d-block text-truncate min-w-0",
                      conversation.unread > 0
                        ? "fw-semibold text-body"
                        : "text-muted",
                    )}
                  >
                    {conversation.lastMessage}
                  </span>
                  {conversation.unread > 0 && (
                    <span className="badge text-bg-success rounded-pill flex-shrink-0">
                      {formatCount(conversation.unread)}
                    </span>
                  )}
                </span>
                <span className="d-flex align-items-center gap-2 mt-1">
                  <span className="text-muted small d-block text-truncate min-w-0">
                    {conversation.topic ?? conversation.role ?? ""}
                    {conversation.online ? " · Online" : " · Offline"}
                  </span>
                  <span className="ms-auto flex-shrink-0">
                    <ConversationStatusBadge status={conversation.status} />
                  </span>
                </span>
              </span>
            </button>
            <button
              type="button"
              className="asb-chat-row-menu btn btn-sm btn-outline-secondary position-absolute"
              style={{ right: 8, top: 8 }}
              aria-label={`Options for ${conversation.name}`}
              aria-expanded={listMenuId === conversation.id}
              onClick={() =>
                setListMenuId((current) =>
                  current === conversation.id ? null : conversation.id,
                )
              }
            >
              <MoreHorizontal size={14} />
            </button>
            {listMenuId === conversation.id && (
              <span className="asb-chat-menu card shadow-sm p-1">
                <button
                  type="button"
                  className="asb-chat-menu-item"
                  onClick={() => {
                    setListMenuId(null);
                    actions.togglePin.mutate(conversation.id);
                  }}
                >
                  <Pin size={14} />{" "}
                  {conversation.pinned ? "Unpin" : "Pin conversation"}
                </button>
                <button
                  type="button"
                  className="asb-chat-menu-item"
                  onClick={() => {
                    setListMenuId(null);
                    actions.toggleMute.mutate(conversation.id);
                  }}
                >
                  {conversation.muted ? (
                    <Volume2 size={14} />
                  ) : (
                    <VolumeX size={14} />
                  )}{" "}
                  {conversation.muted ? "Unmute" : "Mute"}
                </button>
                <button
                  type="button"
                  className="asb-chat-menu-item"
                  onClick={() => {
                    setListMenuId(null);
                    actions.markRead.mutate(conversation.id);
                  }}
                >
                  <CheckCheck size={14} /> Mark as read
                </button>
                <button
                  type="button"
                  className="asb-chat-menu-item"
                  onClick={() => {
                    setListMenuId(null);
                    actions.toggleArchive.mutate(conversation.id);
                  }}
                >
                  <Archive size={14} />{" "}
                  {conversation.archived ? "Unarchive" : "Archive"}
                </button>
              </span>
            )}
          </div>
        ))}
        {visibleConversations.length === 0 && (
          <EmptyState
            icon={MessageSquare}
            title="No conversations"
            message={
              search || filter !== "all"
                ? "No conversations match the current search or filter."
                : "No conversations yet."
            }
            action={
              search || filter !== "all" ? (
                <Button
                  variant="outline-secondary"
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                  }}
                >
                  Clear search and filter
                </Button>
              ) : undefined
            }
          />
        )}
      </div>
    </>
  );
}
