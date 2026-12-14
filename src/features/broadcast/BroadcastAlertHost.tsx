import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Megaphone } from "lucide-react";
import { broadcastMock, renderBroadcast, type Broadcast } from "@/mocks/broadcastApi";
import {
  clearBroadcastSeen,
  markBroadcastMuted,
  markBroadcastSeen,
  nextUnseenBroadcast,
} from "@/lib/broadcastDisplay";
import { useBroadcastAlertStore } from "@/lib/store/broadcastAlert";
import { useAuthStore } from "@/lib/store/auth";
import { useUiStore } from "@/lib/store/ui";
import { playNotificationChime } from "@/lib/sound";
import { FullScreenAlert } from "@/components/ui/FullScreenAlert";

/** Message rendered for the current user (variables filled per recipient). */
function messageFor(broadcast: Broadcast, user: { name: string; email: string; roles: string[] }): string {
  return renderBroadcast(broadcast.message, {
    name: user.name,
    email: user.email,
    role: user.roles[0] ?? "viewer",
  });
}

/**
 * Full-screen alert host (rendered once in AppShell, next to Toasts).
 * Shows the newest SENT full-screen broadcast targeted at the current
 * user, once per broadcast per user, when the dashboard loads — or a
 * manually requested broadcast (composer Preview / list "Show now")
 * immediately, wherever the user is. Closing marks the broadcast seen;
 * ticking "Don't show this again" mutes it instead.
 */
export function BroadcastAlertHost() {
  const user = useAuthStore((state) => state.user);
  const soundOn = useUiStore((state) => state.notificationSound);
  const manual = useBroadcastAlertStore((state) => state.manual);
  const clearManual = useBroadcastAlertStore((state) => state.clearManual);
  const location = useLocation();
  const { data: broadcasts } = useQuery({
    queryKey: ["broadcasts"],
    queryFn: () => broadcastMock.list(),
  });
  const [auto, setAuto] = useState<Broadcast | null>(null);
  const chimedFor = useRef<string | null>(null);

  // Auto-show only on the dashboard (the brief: "on the dashboard on
  // next load"), so it never pops over the composer right after sending.
  useEffect(() => {
    if (!user || location.pathname !== "/dashboard" || manual) return;
    const next = nextUnseenBroadcast(broadcasts ?? [], user.id, "fullscreen");
    setAuto((current) => {
      if (!next) return null;
      return current?.id === next.id ? current : next;
    });
  }, [user, location.pathname, manual, broadcasts]);

  const current = manual ?? auto;
  const isManual = manual !== null;

  useEffect(() => {
    if (!current || !soundOn) return;
    if (chimedFor.current === current.id) return;
    chimedFor.current = current.id;
    playNotificationChime();
  }, [current, soundOn]);

  if (!user || !current) return null;
  return (
    <FullScreenAlert
      open
      title={current.title}
      message={messageFor(current, user)}
      tone={current.tone}
      showDontShowAgain={!isManual}
      onClose={(dontShowAgain) => {
        if (isManual) {
          clearManual();
          return;
        }
        if (dontShowAgain) markBroadcastMuted(current.id);
        else markBroadcastSeen(current.id);
        setAuto(null);
      }}
    />
  );
}

/**
 * Banner host — the newest SENT banner broadcast targeted at the current
 * user, shown once as a dismissible strip at the top of the content.
 * Rendered at the top of <main> in AppShell.
 */
export function BroadcastBannerHost() {
  const user = useAuthStore((state) => state.user);
  const soundOn = useUiStore((state) => state.notificationSound);
  const { data: broadcasts } = useQuery({
    queryKey: ["broadcasts"],
    queryFn: () => broadcastMock.list(),
  });
  const [current, setCurrent] = useState<Broadcast | null>(null);
  const chimedFor = useRef<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const next = nextUnseenBroadcast(broadcasts ?? [], user.id, "banner");
    setCurrent((prev) => {
      if (!next) return prev;
      return prev?.id === next.id ? prev : next;
    });
  }, [user, broadcasts]);

  useEffect(() => {
    if (!current || !soundOn) return;
    if (chimedFor.current === current.id) return;
    chimedFor.current = current.id;
    playNotificationChime();
  }, [current, soundOn]);

  if (!user || !current) return null;
  return (
    <div
      className="alert alert-info d-flex align-items-start gap-2 mb-3"
      role="status"
      data-testid="broadcast-banner"
    >
      <Megaphone size={18} className="flex-shrink-0 mt-1" aria-hidden="true" />
      <div className="flex-grow-1 min-w-0">
        <strong className="d-block">{current.title}</strong>
        <div dangerouslySetInnerHTML={{ __html: messageFor(current, user) }} />
      </div>
      <button
        type="button"
        className="btn-close flex-shrink-0"
        aria-label="Dismiss announcement"
        onClick={() => {
          markBroadcastSeen(current.id);
          setCurrent(null);
        }}
      />
    </div>
  );
}

/** Clear a "Don't show again" mute so the broadcast can auto-show again. */
export function allowBroadcastAgain(broadcast: Broadcast): void {
  clearBroadcastSeen(broadcast.id);
}
