import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { errorMessage } from "@/lib/api/client";
import { useUiStore } from "@/lib/store/ui";
import { loginSchema, type LoginValues } from "@/features/auth/schema";
import { useLogin } from "@/features/auth/hooks";
import { Field } from "@/components/ui/Modal";
import { Button } from "@/components/ui/primitives";
import { NumericCaptcha } from "@/components/ui/NumericCaptcha";
import { GithubIcon, GoogleIcon } from "@/components/ui/BrandIcons";

const REMEMBER_KEY = "asb_remember_me";

function storedRemember(): boolean {
  try {
    return localStorage.getItem(REMEMBER_KEY) === "1";
  } catch {
    return false;
  }
}

export function LoginForm({
  socialFirst = false,
  title = "Welcome back",
  subtitle = "Sign in to continue",
  submitLabel = "Sign in",
  submitVariant = "primary",
}: {
  socialFirst?: boolean;
  /** Heading shown above the form — gov login passes "Sign In". */
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  submitVariant?: "primary" | "dark";
}) {
  const navigate = useNavigate();
  const location = useLocation();
  /* One-click demo logins from /starter pass credentials via location state.
     ProtectedRoute also passes `from` so a deep link (e.g. a /starter feature
     card) lands on its page after sign-in instead of the dashboard. */
  const preset = (location.state ?? null) as { email?: string; password?: string; from?: string } | null;
  const returnTo =
    preset?.from && /^\/[^/]/.test(preset.from) && !preset.from.startsWith("/login") && preset.from !== "/select-role"
      ? preset.from
      : "/dashboard";
  const pushToast = useUiStore((state) => state.pushToast);
  const login = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(storedRemember);
  const [captchaSolved, setCaptchaSolved] = useState(false);
  const [captchaKey, setCaptchaKey] = useState(0);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: preset?.email ?? "admin@example.com",
      password: preset?.password ?? "admin123",
    },
  });

  const socialBlock = (
    <div>
      <div className="d-flex align-items-center gap-2 mt-3 mb-2">
        <span className="border-top flex-grow-1" />
        <span className="text-muted small">Continue with</span>
        <span className="border-top flex-grow-1" />
      </div>
      <div className="d-grid gap-2 d-sm-flex">
        <button
          type="button"
          className="btn btn-outline-secondary flex-fill d-inline-flex align-items-center justify-content-center gap-2"
          onClick={() =>
            pushToast({
              title: "Google sign-in",
              message: "Social sign-in is a mock — not connected.",
              variant: "info",
            })
          }
        >
          <GoogleIcon size={18} />
          Google
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary flex-fill d-inline-flex align-items-center justify-content-center gap-2"
          onClick={() =>
            pushToast({
              title: "GitHub sign-in",
              message: "Social sign-in is a mock — not connected.",
              variant: "info",
            })
          }
        >
          <GithubIcon size={18} />
          GitHub
        </button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-3 text-center">
        <h1 className="h4 mb-0">{title}</h1>
        <span className="text-muted small">{subtitle}</span>
      </div>
      {socialFirst && socialBlock}
      {socialFirst && (
        <div className="d-flex align-items-center gap-2 mt-3 mb-2">
          <span className="border-top flex-grow-1" />
          <span className="text-muted small">or sign in with email</span>
          <span className="border-top flex-grow-1" />
        </div>
      )}
      <form
        onSubmit={handleSubmit((values) => {
          if (!captchaSolved) return;
          try {
            if (rememberMe) localStorage.setItem(REMEMBER_KEY, "1");
            else localStorage.removeItem(REMEMBER_KEY);
          } catch {
            // storage unavailable; login still proceeds
          }
          login.mutate(values, {
            onSuccess: ({ user }) => navigate(user.activeRole ? returnTo : '/select-role', { replace: true }),
            onError: (error) => {
              // Fresh challenge after a failed sign-in.
              setCaptchaKey((key) => key + 1);
              setCaptchaSolved(false);
              pushToast({
                title: "Sign in failed",
                message: errorMessage(error),
                variant: "danger",
              });
            },
          });
        })}
        noValidate
      >
        <Field label="Email" error={errors.email?.message} required>
          <input
            type="email"
            className="form-control"
            autoComplete="email"
            {...register("email")}
          />
        </Field>
        <Field label="Password" error={errors.password?.message} required>
          <div className="input-group">
            <input
              type={showPassword ? "text" : "password"}
              className="form-control"
              autoComplete="current-password"
              {...register("password")}
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </Field>
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div className="form-check mb-0">
            <input
              type="checkbox"
              className="form-check-input"
              id="remember-me"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
            />
            <label className="form-check-label" htmlFor="remember-me">
              Remember me
            </label>
          </div>
          <Link to="/forgot-password" className="small">
            Forgot password?
          </Link>
        </div>
        <NumericCaptcha onChange={setCaptchaSolved} resetKey={captchaKey} />
        <Button
          type="submit"
          className="w-100"
          variant={submitVariant}
          loading={login.isPending}
          disabled={!captchaSolved}
        >
          {submitLabel}
        </Button>
      </form>
      {!socialFirst && socialBlock}
      <div className="alert alert-info mt-3 mb-0 small">
        <span className="d-block">Mock login — admin:</span>
        <span className="d-block">
          <code className="text-break">admin@example.com</code> /{" "}
          <code>admin123</code>
        </span>
        <span className="d-block mt-1">View-only:</span>
        <span className="d-block">
          <code className="text-break">viewer@example.com</code> /{" "}
          <code>viewer123</code>
        </span>
        <span className="d-block mt-1">Multi-role (pick a role after sign-in):</span>
        <span className="d-block">
          <code className="text-break">multi@example.com</code> /{" "}
          <code>multi123</code>
        </span>
      </div>
      <p className="text-center text-muted small mt-3 mb-0">
        Don&apos;t have an account? <Link to="/register">Create one</Link>
      </p>
    </div>
  );
}
