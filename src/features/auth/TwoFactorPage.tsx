import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { errorMessage } from "@/lib/api/client";
import { useAuthStore } from "@/lib/store/auth";
import { DEMO_OTP_CODE, authApi } from "@/features/auth/api";
import { OtpInput } from "@/components/ui/inputs";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { AuthCardHeader } from "@/components/layout/AuthCardHeader";
import { Button } from "@/components/ui/primitives";
import { NumericCaptcha } from "@/components/ui/NumericCaptcha";

export function TwoFactorPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const [code, setCode] = useState("");
  const [backupCode, setBackupCode] = useState("");
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captchaSolved, setCaptchaSolved] = useState(false);
  const [captchaKey, setCaptchaKey] = useState(0);
  const verifyMutation = useMutation({
    mutationFn: (value: string) => authApi.verifyTwoFactor(value),
  });
  const backupMutation = useMutation({
    mutationFn: (value: string) => authApi.verifyBackupCode(value),
  });

  function succeed(
    user: Parameters<typeof setSession>[0],
    token: string,
  ): void {
    setSession(user, token);
    navigate("/dashboard", { replace: true });
  }

  function submitTotp(value: string = code): void {
    if (!captchaSolved) {
      setError("Complete the security check first.");
      return;
    }
    if (value.length !== 6 || verifyMutation.isPending) {
      if (value.length !== 6)
        setError("Enter the 6-digit code from your authenticator app.");
      return;
    }
    setError(null);
    verifyMutation.mutate(value, {
      onSuccess: ({ user, token }) => succeed(user, token),
      onError: (err) => {
        setCaptchaKey((key) => key + 1);
        setCaptchaSolved(false);
        setError(errorMessage(err));
      },
    });
  }

  function submitBackup(): void {
    if (!captchaSolved) {
      setError("Complete the security check first.");
      return;
    }
    if (backupCode.trim().length < 8) {
      setError("Enter a valid backup code.");
      return;
    }
    setError(null);
    backupMutation.mutate(backupCode, {
      onSuccess: ({ user, token }) => succeed(user, token),
      onError: (err) => {
        setCaptchaKey((key) => key + 1);
        setCaptchaSolved(false);
        setError(errorMessage(err));
      },
    });
  }

  const pending = verifyMutation.isPending || backupMutation.isPending;

  return (
    <AuthLayout>
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <AuthCardHeader
            title="Two-factor authentication"
            subtitle={
              useBackupCode
                ? "Enter one of your backup codes."
                : "Enter the 6-digit code from your authenticator app."
            }
          />
          <NumericCaptcha onChange={setCaptchaSolved} resetKey={captchaKey} />
          {useBackupCode ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                submitBackup();
              }}
              noValidate
            >
              <div className="mb-3">
                <label className="form-label" htmlFor="backup-code">
                  Backup code
                </label>
                <input
                  type="text"
                  id="backup-code"
                  className="form-control"
                  autoComplete="off"
                  value={backupCode}
                  disabled={pending}
                  onChange={(event) => {
                    setBackupCode(event.target.value);
                    setError(null);
                  }}
                />
                {error && (
                  <div className="invalid-feedback d-block">{error}</div>
                )}
              </div>
              <Button
                type="submit"
                className="w-100"
                loading={backupMutation.isPending}
                disabled={!captchaSolved}
              >
                Verify backup code
              </Button>
            </form>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                submitTotp();
              }}
              noValidate
            >
              <OtpInput
                value={code}
                onChange={(value) => {
                  setCode(value);
                  setError(null);
                }}
                onComplete={(value) => submitTotp(value)}
                label="Authenticator code"
                disabled={pending}
              />
              {error && (
                <div className="invalid-feedback d-block text-center">
                  {error}
                </div>
              )}
              <Button
                type="submit"
                className="w-100"
                loading={verifyMutation.isPending}
                disabled={code.length !== 6 || !captchaSolved}
              >
                Verify
              </Button>
            </form>
          )}
          <div className="alert alert-info mt-3 mb-0 small text-center">
            Demo TOTP code: <code>{DEMO_OTP_CODE}</code>
          </div>
          <p className="text-center text-muted small mt-3 mb-0">
            <button
              type="button"
              className="btn btn-link p-0 small align-baseline"
              onClick={() => {
                setUseBackupCode((v) => !v);
                setError(null);
              }}
            >
              {useBackupCode
                ? "Use authenticator app instead"
                : "Use a backup code instead"}
            </button>
          </p>
          <p className="text-center text-muted small mt-2 mb-0">
            <Link to="/login">Back to sign in</Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}
