import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  Image as ImageIcon,
  LogIn,
  Palette,
  RotateCcw,
  Server,
  Type,
  type LucideIcon,
} from "lucide-react";
import { appConfig, type AuthLayoutId } from "@/config/app";
import { DEFAULT_FONT, DEFAULT_PALETTE } from "@/lib/theme";
import { apiBaseUrl, isApiMode } from "@/lib/api/client";
import { useBrandingStore } from "@/lib/store/branding";
import { useUiStore } from "@/lib/store/ui";
import { Button, Card, PageHeader } from "@/components/ui/primitives";
import { FileUploader } from "@/components/ui/FileUploader";
import { LogoMark } from "@/components/ui/LogoMark";
import { ThemePicker } from "@/components/ui/ThemePicker";
import {
  SETUP_STEP_LABELS,
  useSetupProgress,
  useSetupStore,
  type SetupSignals,
  type SetupStepId,
} from "@/features/setup/setupStore";

/** Auth layouts, in the same order as `authLayout` in src/config/app.ts.
    `card` is the /login default; every other variant has its own route. */
const AUTH_LAYOUTS: { id: AuthLayoutId; label: string; route: string }[] = [
  { id: "card", label: "Card", route: "/login" },
  { id: "simple", label: "Simple", route: "/login-simple" },
  { id: "split", label: "Split", route: "/login-split" },
  { id: "cover", label: "Cover", route: "/login-cover" },
  { id: "social", label: "Social", route: "/login-social" },
  { id: "image", label: "Image", route: "/login-image" },
  { id: "illustration", label: "Illustration", route: "/login-illustration" },
  { id: "animated", label: "Animated", route: "/login-animated" },
  { id: "gov", label: "Government", route: "/login-gov" },
];

const STEP_ICONS: Record<SetupStepId, LucideIcon> = {
  logo: ImageIcon,
  name: Type,
  theme: Palette,
  auth: LogIn,
  api: Server,
};

/** Done because the app state itself shows it (not a manual mark). */
function isDerivedDone(step: SetupStepId, signals: SetupSignals): boolean {
  switch (step) {
    case "logo":
      return signals.logoSet;
    case "name":
      return signals.nameCustomised;
    case "theme":
      return signals.themeCustomised;
    case "auth":
    case "api":
      return false;
  }
}

function StepCard({
  step,
  done,
  derived,
  children,
  settingsLink,
}: {
  step: SetupStepId;
  done: boolean;
  derived: boolean;
  children: ReactNode;
  settingsLink?: string;
}) {
  const Icon = STEP_ICONS[step];
  const toggleStepDone = useSetupStore((state) => state.toggleStepDone);
  return (
    <Card
      title={
        <span className="d-flex align-items-center gap-2">
          <Icon size={18} aria-hidden="true" />
          {SETUP_STEP_LABELS[step]}
        </span>
      }
      actions={
        done ? (
          <span className="badge text-bg-success d-inline-flex align-items-center gap-1">
            <CheckCircle2 size={14} aria-hidden="true" />
            Done
          </span>
        ) : (
          <span className="badge text-bg-secondary d-inline-flex align-items-center gap-1">
            <Circle size={14} aria-hidden="true" />
            Pending
          </span>
        )
      }
    >
      {children}
      <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
        {settingsLink && (
          <Link to={settingsLink} className="btn btn-sm btn-outline-secondary">
            Open in Settings
            <ArrowRight size={14} className="ms-1" aria-hidden="true" />
          </Link>
        )}
        {derived ? (
          <span className="text-muted small">
            Done — the app already has this set.
          </span>
        ) : (
          <Button
            size="sm"
            variant={done ? "outline-secondary" : "outline-primary"}
            onClick={() => toggleStepDone(step)}
          >
            {done ? "Mark as not done" : "Mark as done"}
          </Button>
        )}
      </div>
    </Card>
  );
}

export function SetupPage() {
  const progress = useSetupProgress();
  const resetSetup = useSetupStore((state) => state.resetSetup);
  const pushToast = useUiStore((state) => state.pushToast);

  const logoUrl = useBrandingStore((state) => state.logoUrl);
  const setLogo = useBrandingStore((state) => state.setLogo);
  const appName = useBrandingStore((state) => state.appName);
  const setAppName = useBrandingStore((state) => state.setAppName);
  const palette = useUiStore((state) => state.palette);
  const font = useUiStore((state) => state.font);
  const theme = useUiStore((state) => state.theme);

  const [logoError, setLogoError] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState(appName);

  const signals: SetupSignals = {
    logoSet: logoUrl !== null,
    nameCustomised: appName !== appConfig.name,
    themeCustomised:
      palette !== DEFAULT_PALETTE ||
      font !== DEFAULT_FONT ||
      theme !== "auto",
  };

  const saveName = () => {
    setAppName(nameDraft);
    pushToast({ title: "App name saved", variant: "success" });
  };

  const apiMode = isApiMode();

  return (
    <>
      <PageHeader
        title="Setup"
        subtitle="First-run checklist — brand the app, pick a look, and choose how it talks to a backend."
      />
      <Card
        title={`${progress.doneCount} of ${progress.total} steps done`}
        subtitle={
          progress.complete
            ? "Setup is complete — everything below is still editable."
            : "Work through the steps below. Progress is saved in this browser."
        }
        actions={
          <Button
            size="sm"
            variant="outline-secondary"
            onClick={() => {
              resetSetup();
              pushToast({ title: "Checklist reset", variant: "info" });
            }}
          >
            <RotateCcw size={14} className="me-1" aria-hidden="true" />
            Reset checklist
          </Button>
        }
      >
        <div
          className="progress"
          role="progressbar"
          aria-valuenow={progress.doneCount}
          aria-valuemin={0}
          aria-valuemax={progress.total}
          aria-label="Setup progress"
        >
          <div
            className="progress-bar"
            style={{
              width: `${(progress.doneCount / progress.total) * 100}%`,
            }}
          />
        </div>
      </Card>

      <div className="row g-3 mt-1">
        <div className="col-12 col-lg-6">
          <StepCard
            step="logo"
            done={progress.done.logo}
            derived={isDerivedDone("logo", signals)}
            settingsLink="/settings"
          >
            <p className="text-muted small">
              The logo shows in the sidebar, on sign-in pages and in Help.
              PNG, SVG or JPG, max 2 MB.
            </p>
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
            {logoUrl && (
              <div className="mt-2">
                <Button
                  size="sm"
                  variant="outline-secondary"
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
            )}
          </StepCard>
        </div>

        <div className="col-12 col-lg-6">
          <StepCard
            step="name"
            done={progress.done.name}
            derived={isDerivedDone("name", signals)}
            settingsLink="/settings"
          >
            <p className="text-muted small">
              The app name shows in the sidebar, the browser tab and sign-in
              pages. The default is{" "}
              <code>{appConfig.name}</code>.
            </p>
            <label className="form-label" htmlFor="setup-app-name">
              App name
            </label>
            <div className="d-flex gap-2">
              <input
                id="setup-app-name"
                className="form-control"
                value={nameDraft}
                onChange={(event) => setNameDraft(event.target.value)}
              />
              <Button
                onClick={saveName}
                disabled={nameDraft.trim() === appName}
              >
                Save
              </Button>
            </div>
          </StepCard>

          <div className="mt-3">
            <StepCard
              step="api"
              done={progress.done.api}
              derived={false}
            >
              <p className="text-muted small">
                {apiMode ? (
                  <>
                    <strong>Real API</strong> — requests go to{" "}
                    <code>{apiBaseUrl}</code>. The app uses your backend for
                    every list, form and dashboard call.
                  </>
                ) : (
                  <>
                    <strong>Mock data</strong> — no <code>VITE_API_URL</code>{" "}
                    is set, so the app serves built-in sample data from the
                    browser. Good for trying things out; nothing leaves this
                    machine.
                  </>
                )}
              </p>
              <p className="text-muted small mb-0">
                To switch, set <code>VITE_API_URL=https://your-api</code> in{" "}
                <code>.env</code> and restart the dev server (or rebuild for
                production). The choice itself is a build-time setting, so
                mark this step done once you have decided.
              </p>
            </StepCard>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <StepCard
            step="theme"
            done={progress.done.theme}
            derived={isDerivedDone("theme", signals)}
            settingsLink="/settings"
          >
            <p className="text-muted small">
              Theme, colour palette, font and density — applied on every page
              as soon as you pick one.
            </p>
            <ThemePicker />
          </StepCard>
        </div>

        <div className="col-12 col-lg-6">
          <StepCard step="auth" done={progress.done.auth} derived={false}>
            <p className="text-muted small">
              The sign-in layout is a build-time choice:{" "}
              <code>authLayout</code> in <code>src/config/app.ts</code>{" "}
              (currently <code>{appConfig.authLayout}</code>). It cannot be
              changed at runtime — edit that line and rebuild to switch.
            </p>
            <div className="d-flex flex-wrap gap-2">
              {AUTH_LAYOUTS.map((layout) => (
                <a
                  key={layout.id}
                  href={layout.route}
                  target="_blank"
                  rel="noreferrer"
                  className={`btn btn-sm ${layout.id === appConfig.authLayout ? "btn-primary" : "btn-outline-secondary"}`}
                >
                  {layout.label}
                  {layout.id === appConfig.authLayout && " (current)"}
                  <ExternalLink
                    size={12}
                    className="ms-1"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
            <p className="text-muted small mt-2 mb-0">
              Previews open the sign-in page in a new tab. Signed-in users
              are redirected away from sign-in pages, so sign out first — or
              open the preview in a private window — to see the layout.
            </p>
          </StepCard>
        </div>
      </div>

      {progress.complete && (
        <div className="alert alert-success mt-3" role="alert">
          Setup complete — the dashboard banner is gone. You can revisit any
          step here or in <Link to="/settings">Settings</Link> at any time.
        </div>
      )}
    </>
  );
}
