import { useMemo, useState } from "react";
import {
  Activity,
  LogOut,
  Monitor,
  Smartphone,
  Tablet,
  Wifi,
} from "lucide-react";
import {
  Button,
  Card,
  EmptyState,
  PageHeader,
} from "@/components/ui/primitives";
import { ConfirmModal } from "@/components/ui/Modal";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/display";
import { useUiStore } from "@/lib/store/ui";
import { sessionsMock } from "@/mocks/sessionsApi";
import { formatDateTime } from "@/lib/utils/format";

const deviceIcon = {
  desktop: Monitor,
  mobile: Smartphone,
  tablet: Tablet,
} as const;

export function SessionsPage() {
  const [sessions, setSessions] = useState(() => sessionsMock.list());
  const [revoking, setRevoking] = useState<
    | { kind: "single"; id: string; label: string }
    | { kind: "all"; count: number }
    | null
  >(null);
  const pushToast = useUiStore((state) => state.pushToast);
  const others = sessions.filter((session) => !session.current);
  const sessionStats = useMemo(
    () => ({
      total: sessions.length,
      activeNow: sessions.filter((session) => session.current).length,
      desktop: sessions.filter((session) => session.device === "desktop")
        .length,
      mobile: sessions.filter((session) => session.device === "mobile").length,
      tablet: sessions.filter((session) => session.device === "tablet").length,
    }),
    [sessions],
  );

  const confirmRevoke = () => {
    if (!revoking) return;
    if (revoking.kind === "single") {
      setSessions(sessionsMock.revoke(revoking.id));
      pushToast({
        title: "Session revoked",
        message: `${revoking.label} was signed out.`,
        variant: "success",
      });
    } else {
      setSessions(sessionsMock.revokeAllOthers());
      pushToast({
        title: "Other sessions revoked",
        message: `${revoking.count} session(s) signed out.`,
        variant: "success",
      });
    }
    setRevoking(null);
  };

  return (
    <>
      <PageHeader
        title="Sessions"
        subtitle="Devices signed in to your account — revoke any you do not recognise."
        actions={
          <Button
            variant="outline-secondary"
            disabled={others.length === 0}
            onClick={() => setRevoking({ kind: "all", count: others.length })}
          >
            <LogOut size={16} className="me-1" /> Revoke all others
          </Button>
        }
      />
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-4 col-lg">
          <StatCard
            title="Total sessions"
            value={String(sessionStats.total)}
            change="Signed-in devices"
            icon={Activity}
          />
        </div>
        <div className="col-6 col-md-4 col-lg">
          <StatCard
            title="Active now"
            value={String(sessionStats.activeNow)}
            change="This device"
            icon={Wifi}
          />
        </div>
        <div className="col-6 col-md-4 col-lg">
          <StatCard
            title="Desktop"
            value={String(sessionStats.desktop)}
            change="Desktop sessions"
            icon={Monitor}
          />
        </div>
        <div className="col-6 col-md-4 col-lg">
          <StatCard
            title="Mobile"
            value={String(sessionStats.mobile)}
            change="Mobile sessions"
            icon={Smartphone}
          />
        </div>
        <div className="col-6 col-md-4 col-lg">
          <StatCard
            title="Tablet"
            value={String(sessionStats.tablet)}
            change="Tablet sessions"
            icon={Tablet}
          />
        </div>
      </div>
      <Card>
        {sessions.length === 0 ? (
          <EmptyState
            icon={Monitor}
            title="No sessions"
            message="You have no active sessions."
          />
        ) : (
          <div className="list-group list-group-flush">
            {sessions.map((session) => {
              const Icon = deviceIcon[session.device];
              return (
                <div
                  key={session.id}
                  className="list-group-item d-flex flex-wrap align-items-center justify-content-between gap-3 px-3 rounded"
                  style={
                    session.current
                      ? { background: "rgba(13, 148, 136, 0.08)" }
                      : undefined
                  }
                >
                  <div className="d-flex align-items-start gap-3">
                    <span className="text-primary mt-1">
                      <Icon size={22} />
                    </span>
                    <div>
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <strong>{session.deviceLabel}</strong>
                        {session.current && <Badge>This device</Badge>}
                      </div>
                      <div className="text-muted small">
                        {session.browser} · {session.ip} · {session.location}
                      </div>
                      <div className="text-muted small">
                        Last active {formatDateTime(session.lastActive)}
                      </div>
                    </div>
                  </div>
                  {session.current ? (
                    <span className="text-muted small">Current session</span>
                  ) : (
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      onClick={() =>
                        setRevoking({
                          kind: "single",
                          id: session.id,
                          label: session.deviceLabel,
                        })
                      }
                    >
                      Revoke
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <p className="text-muted small mb-0 mt-3">
          If you see a device you do not recognise, revoke it and change your
          password from your profile.
        </p>
      </Card>
      <ConfirmModal
        open={revoking !== null}
        title={
          revoking?.kind === "all"
            ? "Revoke all other sessions?"
            : "Revoke session?"
        }
        message={
          revoking?.kind === "single"
            ? `Revoke “${revoking.label}”? The device will be signed out and will need to sign in again.`
            : revoking
              ? `Revoke ${revoking.count} other session(s)? Those devices will be signed out and will need to sign in again.`
              : ""
        }
        confirmLabel="Revoke"
        onClose={() => setRevoking(null)}
        onConfirm={confirmRevoke}
      />
    </>
  );
}
