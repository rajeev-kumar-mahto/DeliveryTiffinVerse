import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import { useAuthStore } from "@/lib/store/auth";
import { useUiStore } from "@/lib/store/ui";
import { usePreferencesStore } from "@/lib/store/preferences";
import { errorMessage } from "@/lib/api/client";
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from "@/features/auth/schema";
import { useChangePassword } from "@/features/auth/hooks";
import { useUsersAll } from "@/features/users/hooks";
import { apiKeysMock } from "@/mocks/apiKeysApi";
import { sessionsMock } from "@/mocks/sessionsApi";
import { readAudit } from "@/lib/audit";
import { ConfirmModal, Field } from "@/components/ui/Modal";
import { Button, Card, Loading, PageHeader } from "@/components/ui/primitives";
import { ActivityTimeline } from "@/components/ui/ActivityTimeline";
import { FileUploader } from "@/components/ui/FileUploader";
import { OtpInput, PasswordStrength } from "@/components/ui/inputs";
import { formatDate, initials } from "@/lib/utils/format";

const AVATAR_KEY = "asb_avatar";

/** "users.edit" → "Edit users", "dashboard.view" → "View dashboard". */
function permissionLabel(permission: string): string {
  const [resource = "", ...rest] = permission.split(".");
  const titleCase = (value: string) =>
    value.charAt(0).toUpperCase() + value.slice(1);
  return `${titleCase(rest.join(" ") || "view")} ${titleCase(resource)}`.trim();
}

function loadAvatar(): string | null {
  try {
    return localStorage.getItem(AVATAR_KEY);
  } catch {
    return null;
  }
}

const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Enter a valid email address."),
});

type ProfileValues = z.infer<typeof profileSchema>;

export function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const pushToast = useUiStore((state) => state.pushToast);
  const prefs = usePreferencesStore();
  const changePassword = useChangePassword();
  const { data: allUsers } = useUsersAll({});
  const [avatar, setAvatar] = useState<string | null>(() => loadAvatar());
  const [sessions, setSessions] = useState(() => sessionsMock.list());
  const [revoking, setRevoking] = useState<{
    id: string;
    label: string;
  } | null>(null);
  const [apiKeyCount, setApiKeyCount] = useState<{
    total: number;
    active: number;
  } | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [twoFactorDone, setTwoFactorDone] = useState(prefs.twoFactorEnabled);
  const myActivity = useMemo(
    () => readAudit().filter((entry) => entry.actor === user?.name),
    [user?.name],
  );
  const memberSince = useMemo(
    () => allUsers?.find((u) => u.email === user?.email)?.createdAt,
    [allUsers, user?.email],
  );

  useEffect(() => {
    void apiKeysMock
      .list()
      .then((keys) =>
        setApiKeyCount({
          total: keys.length,
          active: keys.filter((k) => k.status === "active").length,
        }),
      );
  }, []);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isDirty: profileDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name ?? "", email: user?.email ?? "" },
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
  });
  const newPassword = watch("newPassword") ?? "";

  if (!user) return <Loading />;
  return (
    <>
      <PageHeader
        title="Profile"
        subtitle="Your account details, security and recent activity."
      />
      <div className="row g-3">
        <div className="col-12 col-lg-5">
          <Card title="Account">
            <div className="d-flex align-items-center gap-3 mb-3">
              {avatar ? (
                <img
                  src={avatar}
                  alt={user.name}
                  className="rounded-circle object-fit-cover"
                  width={56}
                  height={56}
                />
              ) : (
                <span
                  className="asb-avatar bg-primary"
                  style={{
                    width: "3.5rem",
                    height: "3.5rem",
                    fontSize: "1.25rem",
                  }}
                >
                  {initials(user.name)}
                </span>
              )}
              <div>
                <h5 className="mb-0">{user.name}</h5>
                <span className="text-muted">{user.email}</span>
              </div>
            </div>
            <FileUploader
              accept="image/png,image/jpeg"
              multiple={false}
              maxSizeMb={2}
              onFiles={(files) => {
                const file = files[0]?.file;
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const dataUrl = reader.result as string;
                  setAvatar(dataUrl);
                  try {
                    localStorage.setItem(AVATAR_KEY, dataUrl);
                  } catch {
                    // quota exceeded; in-memory only
                  }
                  pushToast({ title: "Avatar updated", variant: "success" });
                };
                reader.readAsDataURL(file);
              }}
            />
            {avatar && (
              <Button
                variant="outline-secondary"
                size="sm"
                className="mt-2"
                onClick={() => {
                  setAvatar(null);
                  try {
                    localStorage.removeItem(AVATAR_KEY);
                  } catch {
                    // ignore
                  }
                }}
              >
                Remove avatar
              </Button>
            )}
            <hr />
            <form
              onSubmit={handleProfileSubmit((values) => {
                setUser({ ...user, name: values.name, email: values.email });
                pushToast({ title: "Profile saved", variant: "success" });
              })}
              noValidate
            >
              <Field label="Name" error={profileErrors.name?.message} required>
                <input className="form-control" {...registerProfile("name")} />
              </Field>
              <Field
                label="Email"
                error={profileErrors.email?.message}
                required
              >
                <input
                  type="email"
                  className="form-control"
                  {...registerProfile("email")}
                />
              </Field>
              <div className="d-flex align-items-center gap-2">
                <Button type="submit" disabled={!profileDirty}>
                  Save profile
                </Button>
                {!profileDirty && (
                  <span className="text-muted small">No changes yet</span>
                )}
              </div>
            </form>
            <dl className="row mb-0 mt-3">
              <dt className="col-4">Roles</dt>
              <dd className="col-8">{user.roles.join(", ")}</dd>
              <dt className="col-4">Permissions</dt>
              <dd className="col-8">
                {user.permissions.map(permissionLabel).join(", ")}
              </dd>
              <dt className="col-4">Member since</dt>
              <dd className="col-8">
                {memberSince ? formatDate(memberSince) : "—"}
              </dd>
            </dl>
          </Card>
          <Card title="My API keys" className="mt-3">
            {apiKeyCount === null ? (
              <p className="text-muted mb-0">Loading…</p>
            ) : (
              <p className="mb-2">
                {apiKeyCount.active} active of {apiKeyCount.total} key
                {apiKeyCount.total === 1 ? "" : "s"}.
              </p>
            )}
            <Link to="/api-keys" className="btn btn-sm btn-outline-secondary">
              Manage API keys
            </Link>
          </Card>
        </div>
        <div className="col-12 col-lg-7">
          <Card title="Change password">
            <form
              onSubmit={handleSubmit((values) =>
                changePassword.mutate(values, {
                  onSuccess: () => {
                    reset();
                    pushToast({
                      title: "Password changed",
                      variant: "success",
                    });
                  },
                  onError: (error) =>
                    pushToast({
                      title: "Change failed",
                      message: errorMessage(error),
                      variant: "danger",
                    }),
                }),
              )}
              noValidate
            >
              <Field
                label="Current password"
                error={errors.currentPassword?.message}
                required
              >
                <input
                  type="password"
                  className="form-control"
                  autoComplete="current-password"
                  {...register("currentPassword")}
                />
              </Field>
              <Field
                label="New password"
                error={errors.newPassword?.message}
                required
              >
                <input
                  type="password"
                  className="form-control"
                  autoComplete="new-password"
                  {...register("newPassword")}
                />
                <PasswordStrength
                  password={newPassword}
                  confirmPassword={watch("confirmPassword") ?? ""}
                />
              </Field>
              <Field
                label="Confirm new password"
                error={errors.confirmPassword?.message}
                required
              >
                <input
                  type="password"
                  className="form-control"
                  autoComplete="new-password"
                  {...register("confirmPassword")}
                />
              </Field>
              <Button type="submit" loading={changePassword.isPending}>
                Change password
              </Button>
            </form>
            <p className="text-muted small mt-3 mb-0">
              Mock mode accepts any current password. Passwords must match — the
              form shows the error if they do not.
            </p>
          </Card>
          <Card title="Two-factor authentication (2FA)" className="mt-3">
            {twoFactorDone ? (
              <p className="mb-2">
                <span className="badge text-bg-success">Enabled</span>{" "}
                <span className="text-muted small">
                  Sign-in asks for a one-time code.
                </span>
              </p>
            ) : (
              <>
                <p className="text-muted small">
                  Mock setup — scan the code below with any authenticator app,
                  then enter the 6-digit code it shows. Any 6 digits work in
                  this demo.
                </p>
                <div
                  className="border rounded p-3 mb-3 d-inline-block"
                  aria-label="Mock QR code — any authenticator app would scan this in a real setup"
                >
                  <div
                    style={{
                      width: 120,
                      height: 120,
                      backgroundImage:
                        "repeating-conic-gradient(#111 0% 25%, #fff 0% 50%)",
                      backgroundSize: "12px 12px",
                      opacity: 0.85,
                    }}
                  />
                  <div className="text-center small mt-2">
                    <code>ASB-2FA-{user.id.toUpperCase()}</code>
                  </div>
                </div>
                <OtpInput
                  label="Authenticator code"
                  value={otpCode}
                  onChange={setOtpCode}
                />
                <Button
                  disabled={otpCode.length !== 6}
                  onClick={() => {
                    prefs.set({ twoFactorEnabled: true });
                    setTwoFactorDone(true);
                    pushToast({ title: "2FA enabled", variant: "success" });
                  }}
                >
                  Verify and enable 2FA
                </Button>
              </>
            )}
            {twoFactorDone && (
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={() => {
                  prefs.set({ twoFactorEnabled: false });
                  setTwoFactorDone(false);
                  setOtpCode("");
                }}
              >
                Disable 2FA
              </Button>
            )}
          </Card>
          <Card title="My sessions" className="mt-3">
            {sessions.length === 0 ? (
              <p className="text-muted mb-0">No sessions.</p>
            ) : (
              <ul className="list-group list-group-flush">
                {sessions.map((session) => (
                  <li
                    key={session.id}
                    className="list-group-item px-0 d-flex justify-content-between align-items-center gap-2"
                  >
                    <span>
                      <strong>{session.deviceLabel}</strong>{" "}
                      <span className="text-muted small">
                        · {session.browser} · {session.ip}
                      </span>
                      {session.current && (
                        <span className="badge text-bg-success ms-2">
                          This device
                        </span>
                      )}
                    </span>
                    {!session.current && (
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() =>
                          setRevoking({
                            id: session.id,
                            label: session.deviceLabel,
                          })
                        }
                      >
                        Revoke
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <Link
              to="/sessions"
              className="btn btn-sm btn-outline-secondary mt-2"
            >
              All sessions
            </Link>
          </Card>
          <Card title="My activity" className="mt-3">
            <ActivityTimeline items={myActivity} limit={6} />
          </Card>
        </div>
      </div>
      <ConfirmModal
        open={revoking !== null}
        title="Revoke session?"
        message={
          revoking
            ? `Revoke “${revoking.label}”? The device will be signed out and will need to sign in again.`
            : ""
        }
        confirmLabel="Revoke"
        onClose={() => setRevoking(null)}
        onConfirm={() => {
          if (!revoking) return;
          setSessions(sessionsMock.revoke(revoking.id));
          pushToast({ title: "Session revoked", variant: "success" });
          setRevoking(null);
        }}
      />
    </>
  );
}
