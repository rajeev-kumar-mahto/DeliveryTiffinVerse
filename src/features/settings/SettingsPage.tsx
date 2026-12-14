import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useUiStore } from "@/lib/store/ui";
import { useAuthStore } from "@/lib/store/auth";
import { useBrandingStore } from "@/lib/store/branding";
import { usePreferencesStore } from "@/lib/store/preferences";
import { appConfig } from "@/config/app";
import {
  setLanguage,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from "@/lib/i18n";
import { Card, PageHeader } from "@/components/ui/primitives";
import { Button } from "@/components/ui/primitives";
import { ThemePicker } from "@/components/ui/ThemePicker";
import { FileUploader } from "@/components/ui/FileUploader";
import { LogoMark } from "@/components/ui/LogoMark";
import { ConfirmModal, Field } from "@/components/ui/Modal";

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="form-check form-switch mb-3">
      <input
        type="checkbox"
        className="form-check-input"
        role="switch"
        id={`pref-${label}`}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <label className="form-check-label" htmlFor={`pref-${label}`}>
        {label}
        {hint && <span className="d-block text-muted small">{hint}</span>}
      </label>
    </div>
  );
}

export function SettingsPage() {
  const pushToast = useUiStore((state) => state.pushToast);
  const canManage = useAuthStore((state) => state.hasPermission("settings.manage"));
  const notificationSound = useUiStore((state) => state.notificationSound);
  const setNotificationSound = useUiStore(
    (state) => state.setNotificationSound,
  );
  const logoUrl = useBrandingStore((state) => state.logoUrl);
  const setLogo = useBrandingStore((state) => state.setLogo);
  const appName = useBrandingStore((state) => state.appName);
  const setAppName = useBrandingStore((state) => state.setAppName);
  const tagline = useBrandingStore((state) => state.tagline);
  const setTagline = useBrandingStore((state) => state.setTagline);
  const prefs = usePreferencesStore();
  const { i18n } = useTranslation();
  const [logoError, setLogoError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [nameDraft, setNameDraft] = useState(appName);
  const [taglineDraft, setTaglineDraft] = useState(tagline);
  const installed =
    typeof window !== "undefined" &&
    window.matchMedia("(display-mode: standalone)").matches;

  const clearMockData = () => {
    try {
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("asb_")) keys.push(key);
      }
      for (const key of keys) localStorage.removeItem(key);
    } catch {
      // ignore
    }
    window.location.reload();
  };

  const saveBranding = () => {
    setAppName(nameDraft);
    setTagline(taglineDraft);
    pushToast({ title: "Branding saved", variant: "success" });
  };

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="App-level settings — appearance, language, branding, notifications and security."
      />
      <div className="row g-3">
        <div className="col-12">
          <Card
            title="Appearance"
            subtitle="Theme, colour palette, font and density. Saved in your browser and applied on every page."
          >
            <ThemePicker />
          </Card>
        </div>
        <div className="col-12 col-lg-6">
          <Card
            title="Language"
            subtitle="The language for navigation, the dashboard and sign-in pages."
          >
            <div className="mb-3" style={{ maxWidth: 320 }}>
              <label className="form-label" htmlFor="settings-language">
                Language
              </label>
              <select
                id="settings-language"
                className="form-select"
                value={i18n.language}
                onChange={(event) =>
                  setLanguage(event.target.value as SupportedLanguage)
                }
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.id} value={lang.id}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-muted small mb-0">
              English and Hindi are available. Only navigation, the dashboard
              and sign-in pages are translated so far — the rest of the app
              stays in English for now.
            </p>
          </Card>
          <Card
            title="Branding"
            subtitle="Logo, app name and tagline — applied everywhere immediately: sidebar, sign-in pages and Help."
            className="mt-3"
          >
            <h3 className="h6">Logo</h3>
            <div className="d-flex gap-3 mb-3">
              <div
                className="border rounded p-3 text-center flex-grow-1"
                style={{ background: "#fff" }}
              >
                <LogoMark size={40} />
                <div className="text-muted small mt-1">Light mode</div>
              </div>
              <div
                className="border rounded p-3 text-center flex-grow-1"
                style={{ background: "var(--tblr-dark)" }}
              >
                <LogoMark size={40} />
                <div className="text-white-50 small mt-1">Dark mode</div>
              </div>
            </div>
            <FileUploader
              accept="image/png,image/svg+xml,image/jpeg"
              multiple={false}
              maxSizeMb={2}
              onFiles={(files) => {
                const file = files[0]?.file;
                if (!file) return;
                if (
                  !["image/png", "image/svg+xml", "image/jpeg"].includes(
                    file.type,
                  )
                ) {
                  setLogoError("Only PNG, SVG or JPG logos are accepted.");
                  return;
                }
                const reader = new FileReader();
                reader.onload = () => {
                  setLogo(reader.result as string);
                  setLogoError(null);
                  pushToast({
                    title: "Logo updated",
                    message:
                      "The new logo now shows in the sidebar and on sign-in pages.",
                    variant: "success",
                  });
                };
                reader.readAsDataURL(file);
              }}
            />
            {logoError && (
              <div className="alert alert-danger mt-2 py-2 small">
                {logoError}
              </div>
            )}
            <div className="d-flex gap-2 mt-3">
              <Button
                variant="outline-secondary"
                disabled={!logoUrl}
                onClick={() => {
                  setLogo(null);
                  pushToast({
                    title: "Logo reset",
                    message: "Back to the default AS monogram.",
                    variant: "success",
                  });
                }}
              >
                Remove / reset to default
              </Button>
            </div>
            <p className="text-muted small mt-2 mb-3">
              PNG / SVG / JPG, max 2 MB, square-ish works best. Saved in this
              browser. Note: the installed PWA icon does not change until the
              app is rebuilt — only the in-app logo updates instantly.
            </p>
            <hr />
            <Field label="App name" required>
              <input
                className="form-control"
                value={nameDraft}
                onChange={(event) => setNameDraft(event.target.value)}
              />
            </Field>
            <Field label="Tagline">
              <input
                className="form-control"
                value={taglineDraft}
                onChange={(event) => setTaglineDraft(event.target.value)}
              />
            </Field>
            {canManage && (
              <Button
                onClick={saveBranding}
                disabled={
                  nameDraft.trim() === appName &&
                  taglineDraft.trim() === tagline
                }
              >
                Save branding
              </Button>
            )}
            <dl className="row mb-0 mt-3">
              <dt className="col-4">Primary colour</dt>
              <dd className="col-8">
                <code>{appConfig.primaryColor}</code>
              </dd>
              <dt className="col-4">Features</dt>
              <dd className="col-8">
                Products {appConfig.features.products ? "on" : "off"} ·
                Components demo{" "}
                {appConfig.features.componentsDemo ? "on" : "off"}
              </dd>
            </dl>
          </Card>
        </div>
        <div className="col-12 col-lg-6">
          <Card
            title="Notifications"
            subtitle="Which alerts the app shows you."
          >
            <Toggle
              label="Email digest"
              hint="A daily summary of new activity."
              checked={prefs.emailDigest}
              onChange={(v) => prefs.set({ emailDigest: v })}
            />
            <Toggle
              label="Broadcast alerts"
              hint="Notify me when a broadcast is sent."
              checked={prefs.broadcastAlerts}
              onChange={(v) => prefs.set({ broadcastAlerts: v })}
            />
            <Toggle
              label="Low-stock alerts"
              hint="Warn me when a product drops below 10 units."
              checked={prefs.lowStockAlerts}
              onChange={(v) => prefs.set({ lowStockAlerts: v })}
            />
            <Toggle
              label="Notification sound"
              hint="Play a soft chime when a notification arrives. Off means silent."
              checked={notificationSound}
              onChange={setNotificationSound}
            />
          </Card>
          <Card
            title="Security"
            subtitle="Session and sign-in controls."
            className="mt-3"
          >
            <div className="mb-3">
              <label className="form-label" htmlFor="session-timeout">
                Session timeout
              </label>
              <select
                id="session-timeout"
                className="form-select"
                value={prefs.sessionTimeoutMinutes}
                onChange={(event) => {
                  prefs.set({
                    sessionTimeoutMinutes: Number(event.target.value),
                  });
                  pushToast({
                    title: "Session timeout saved",
                    variant: "success",
                  });
                }}
              >
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={60}>1 hour</option>
                <option value={480}>8 hours</option>
              </select>
            </div>
            <Toggle
              label="Two-factor authentication (2FA)"
              hint="Require a one-time code at sign-in. Mock toggle — the 2FA page shows a demo QR code."
              checked={prefs.twoFactorEnabled}
              onChange={(v) => prefs.set({ twoFactorEnabled: v })}
            />
          </Card>
          <Card
            title="PWA"
            subtitle="Installable app and offline behaviour."
            className="mt-3"
          >
            <p className="mb-1">
              Status:{" "}
              <span className="badge text-bg-primary">
                {installed
                  ? "Installed (standalone)"
                  : "Running in the browser"}
              </span>
            </p>
            <p className="text-muted small mb-0">
              {installed
                ? "The app is installed. Offline, the service worker serves the cached shell and an offline fallback page."
                : "Use the browser menu → Install app to install it. Offline, the service worker serves the cached shell and an offline fallback page."}
            </p>
          </Card>
          <Card
            title="Danger zone"
            subtitle="Reset the demo data in this browser."
            className="mt-3"
          >
            <p className="text-muted small">
              Clears all demo data stored in this browser — users, products,
              broadcasts, saved views, logo, theme and branding — and reloads
              the starter to its original demo state.
            </p>
            {canManage && (
              <Button variant="danger" onClick={() => setConfirmClear(true)}>
                Clear mock data / reset demo
              </Button>
            )}
          </Card>
        </div>
        <div className="col-12 col-lg-6">
          <Card title="Toasts">
            <p className="text-muted">
              Try the toast notifications the app uses for confirmations and
              errors.
            </p>
            <div className="d-flex gap-2">
              <Button
                variant="success"
                onClick={() =>
                  pushToast({
                    title: "Saved",
                    message: "Settings saved.",
                    variant: "success",
                  })
                }
              >
                Show success toast
              </Button>
              <Button
                variant="danger"
                onClick={() =>
                  pushToast({
                    title: "Something failed",
                    message: "This is an error toast.",
                    variant: "danger",
                  })
                }
              >
                Show error toast
              </Button>
            </div>
          </Card>
        </div>
      </div>
      <ConfirmModal
        open={confirmClear}
        title="Clear mock data?"
        message="This removes all demo data stored in this browser (users, products, broadcasts, saved views, logo, theme) and reloads the page. The seeded demo data comes back on next load."
        confirmLabel="Clear and reload"
        onClose={() => setConfirmClear(false)}
        onConfirm={() => {
          setConfirmClear(false);
          clearMockData();
        }}
      />
    </>
  );
}
