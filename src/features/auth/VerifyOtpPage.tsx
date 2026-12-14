import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { errorMessage } from "@/lib/api/client";
import { useAuthStore } from "@/lib/store/auth";
import { useUiStore } from "@/lib/store/ui";
import { DEMO_OTP_CODE, authApi } from "@/features/auth/api";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { AuthCardHeader } from "@/components/layout/AuthCardHeader";
import { OtpInput } from "@/components/ui/inputs";
import { Button } from "@/components/ui/primitives";
import { NumericCaptcha } from "@/components/ui/NumericCaptcha";

const CODE_LENGTH = 6;
const RESEND_WAIT_SECONDS = 30;

export function VerifyOtpPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const pushToast = useUiStore((state) => state.pushToast);
  const setSession = useAuthStore((state) => state.setSession);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(RESEND_WAIT_SECONDS);
  const [captchaSolved, setCaptchaSolved] = useState(false);
  const [captchaKey, setCaptchaKey] = useState(0);
  const verifyMutation = useMutation({
    mutationFn: (value: string) => authApi.verifyOtp(value, email || undefined),
  });
  const resendMutation = useMutation({
    mutationFn: () => authApi.resendOtp(email || undefined),
  });

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(
      () => setResendIn((value) => value - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  function submit(value: string = code): void {
    if (!captchaSolved) {
      setError("Complete the security check first.");
      return;
    }
    if (value.length !== CODE_LENGTH || verifyMutation.isPending) {
      if (value.length !== CODE_LENGTH) setError("Enter the 6-digit code.");
      return;
    }
    setError(null);
    verifyMutation.mutate(value, {
      onSuccess: ({ user, token }) => {
        setSession(user, token);
        navigate("/dashboard", { replace: true });
      },
      onError: (err) => {
        setCaptchaKey((key) => key + 1);
        setCaptchaSolved(false);
        setError(errorMessage(err));
      },
    });
  }

  return (
    <AuthLayout>
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <AuthCardHeader
            title="Verify your email"
            subtitle={
              email
                ? `We sent a 6-digit code to ${email}.`
                : "Enter the 6-digit code we sent you."
            }
          />
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
            noValidate
          >
            <OtpInput
              value={code}
              onChange={(value) => {
                setCode(value);
                setError(null);
              }}
              onComplete={(value) => submit(value)}
              label="One-time code"
              disabled={verifyMutation.isPending}
            />
            {error && (
              <div className="invalid-feedback d-block text-center">
                {error}
              </div>
            )}
            <NumericCaptcha onChange={setCaptchaSolved} resetKey={captchaKey} />
            <Button
              type="submit"
              className="w-100"
              loading={verifyMutation.isPending}
              disabled={code.length !== CODE_LENGTH || !captchaSolved}
            >
              Verify
            </Button>
          </form>
          <div className="alert alert-info mt-3 mb-0 small text-center">
            Demo code: <code>{DEMO_OTP_CODE}</code>
          </div>
          <p className="text-center text-muted small mt-3 mb-0">
            Didn&apos;t get the code?{" "}
            <button
              type="button"
              className="btn btn-link p-0 small align-baseline"
              disabled={resendIn > 0 || resendMutation.isPending}
              onClick={() =>
                resendMutation.mutate(undefined, {
                  onSuccess: () => {
                    setResendIn(RESEND_WAIT_SECONDS);
                    pushToast({
                      title: "Code resent",
                      message: "A new code was sent to your email.",
                      variant: "success",
                    });
                  },
                  onError: (err) =>
                    pushToast({
                      title: "Could not resend code",
                      message: errorMessage(err),
                      variant: "danger",
                    }),
                })
              }
            >
              {resendIn > 0
                ? `Resend in 0:${String(resendIn).padStart(2, "0")}`
                : "Resend code"}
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
