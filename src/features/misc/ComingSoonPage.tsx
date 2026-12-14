import { useState } from "react";
import type { FormEvent } from "react";
import { Bell, Rocket } from "lucide-react";
import { Button, Card, PageHeader } from "@/components/ui/primitives";
import { useUiStore } from "@/lib/store/ui";

export function ComingSoonPage() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState("");
  const pushToast = useUiStore((state) => state.pushToast);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setSubscribed(true);
    pushToast({
      title: "You are on the list",
      message: `We will email ${email.trim()} when this launches.`,
      variant: "success",
    });
  };

  return (
    <>
      <PageHeader title="Coming soon" subtitle="Something new is on its way." />
      <Card className="text-center">
        <div className="py-4">
          <span className="text-primary d-inline-block mb-3">
            <Rocket size={48} />
          </span>
          <h2 className="h4 mb-2">We are building something new</h2>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: 480 }}>
            This feature is still in the works. Leave your email and we will let
            you know the moment it launches — no spam, just the one
            announcement.
          </p>
          {subscribed ? (
            <div
              className="alert alert-success d-inline-flex align-items-center gap-2 mb-0"
              role="status"
            >
              <Bell size={16} /> Thanks — you are on the list. We will email{" "}
              {email.trim()} when it launches.
            </div>
          ) : (
            <form
              className="d-flex flex-column flex-sm-row gap-2 justify-content-center mx-auto"
              style={{ maxWidth: 480 }}
              onSubmit={submit}
              noValidate
            >
              <label className="visually-hidden" htmlFor="coming-soon-email">
                Email address
              </label>
              <div className="flex-grow-1" style={{ minWidth: 220 }}>
                <input
                  id="coming-soon-email"
                  type="email"
                  className="form-control w-100"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={error !== ""}
                  aria-describedby={error ? "coming-soon-error" : undefined}
                />
              </div>
              <Button type="submit" className="w-100 w-sm-auto">
                Notify me
              </Button>
              {error && (
                <div
                  id="coming-soon-error"
                  className="invalid-feedback d-block w-100 text-start"
                  role="alert"
                >
                  {error}
                </div>
              )}
            </form>
          )}
        </div>
      </Card>
    </>
  );
}
