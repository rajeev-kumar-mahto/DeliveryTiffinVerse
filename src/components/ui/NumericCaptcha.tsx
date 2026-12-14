import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";

/* Mock CAPTCHA — a plain 4-digit code rendered as a slightly distorted
   SVG image. No external service, no paid provider. The form must not
   submit until the challenge is solved; a wrong answer shows an error
   and deals a new challenge. Static SVG only, so reduced-motion needs
   no special case. This is the ONLY captcha in the app. */

export interface NumericCaptchaChallenge {
  code: string;
}

export function createNumericCaptchaChallenge(
  random: () => number = Math.random,
): NumericCaptchaChallenge {
  const code = String(1000 + Math.floor(random() * 9000));
  return { code };
}

export function isNumericCaptchaAnswer(
  challenge: NumericCaptchaChallenge,
  value: string,
): boolean {
  return value.trim() === challenge.code;
}

/* Deterministic per-challenge jitter so the SVG does not reshuffle on
   every render, but a new challenge looks different. */
function jitter(seed: number, index: number): { dx: number; dy: number; rot: number } {
  const s = Math.sin(seed * 127.1 + index * 311.7) * 43758.5453;
  const frac = s - Math.floor(s);
  const s2 = Math.sin(seed * 269.5 + index * 183.3) * 28001.8384;
  const frac2 = s2 - Math.floor(s2);
  return {
    dx: (frac - 0.5) * 4,
    dy: (frac2 - 0.5) * 6,
    rot: (frac - 0.5) * 24,
  };
}

export function NumericCaptcha({
  onChange,
  resetKey,
}: {
  /** Called with true once solved, false again on refresh/reset. */
  onChange: (solved: boolean) => void;
  /** Change to deal a fresh challenge (e.g. after a failed submit). */
  resetKey?: unknown;
}) {
  const inputId = useId();
  const [challenge, setChallenge] = useState<NumericCaptchaChallenge>(() =>
    createNumericCaptchaChallenge(),
  );
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  const dealNew = useCallback(() => {
    setChallenge(createNumericCaptchaChallenge());
    setValue("");
    setError(null);
    setSolved(false);
    onChange(false);
  }, [onChange]);

  useEffect(() => {
    if (resetKey === undefined) return;
    dealNew();
    // Only re-deal when the parent bumps the key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  const chars = useMemo(() => challenge.code.split(""), [challenge]);
  const seed = Number(challenge.code);

  function handleInput(next: string): void {
    const digits = next.replace(/[^\d]/g, "").slice(0, 4);
    setValue(digits);
    setError(null);
    if (digits.length === 0) return;
    if (digits.length < 4) return;
    if (isNumericCaptchaAnswer(challenge, digits)) {
      setSolved(true);
      onChange(true);
      return;
    }
    setError("That code is incorrect — try a new challenge.");
    setChallenge(createNumericCaptchaChallenge());
    setValue("");
    setSolved(false);
    onChange(false);
  }

  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={inputId}>
        Security check <span className="text-danger">*</span>
      </label>
      <div className="d-flex align-items-stretch gap-2">
        <svg
          className="asb-captcha-svg flex-grow-1"
          viewBox="0 0 220 56"
          role="img"
          aria-label={`Captcha code: ${challenge.code}`}
          style={{
            /* Tabler tokens: the --bs-* vars are NOT defined by this theme
               (probed empty in both modes), so the SVG fell back to black
               digits / invisible lines in dark mode. */
            background: "var(--tblr-bg-surface-secondary)",
            border: "1px solid var(--tblr-border-color)",
            borderRadius: "0.375rem",
            maxWidth: 220,
            minHeight: 56,
          }}
        >
          <path
            d="M8 14 C 60 4, 120 26, 212 12"
            fill="none"
            style={{ stroke: "var(--tblr-border-color)" }}
            strokeWidth="1.5"
          />
          <path
            d="M8 44 C 70 34, 140 52, 212 40"
            fill="none"
            style={{ stroke: "var(--tblr-border-color)" }}
            strokeWidth="1.5"
          />
          <circle cx="28" cy="26" r="1.6" style={{ fill: "var(--tblr-secondary)" }} />
          <circle cx="190" cy="30" r="1.6" style={{ fill: "var(--tblr-secondary)" }} />
          <circle cx="120" cy="10" r="1.4" style={{ fill: "var(--tblr-secondary)" }} />
          {chars.map((ch, i) => {
            const j = jitter(seed, i);
            return (
              <text
                key={`${ch}-${i}`}
                x={14 + i * 48 + j.dx}
                y={36 + j.dy}
                fontSize="26"
                fontWeight="700"
                style={{ fill: "var(--tblr-body-color)" }}
                transform={`rotate(${j.rot} ${14 + i * 48} 36)`}
              >
                {ch}
              </text>
            );
          })}
        </svg>
        <button
          type="button"
          className="btn btn-outline-secondary flex-shrink-0"
          aria-label="New challenge"
          title="New challenge"
          onClick={dealNew}
        >
          <RefreshCw size={16} />
        </button>
      </div>
      <span className="visually-hidden" data-testid="captcha-question">
        Captcha code: {challenge.code}
      </span>
      <div className="input-group mt-2">
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className="form-control"
          placeholder="Enter the 4-digit code"
          aria-label="Captcha answer"
          value={value}
          disabled={solved}
          onChange={(event) => handleInput(event.target.value)}
        />
        {solved && (
          <span
            className="input-group-text text-success"
            aria-label="Captcha solved"
          >
            <ShieldCheck size={18} />
          </span>
        )}
      </div>
      {solved ? (
        <div className="form-text text-success">
          Verified — you can continue.
        </div>
      ) : (
        <div className="form-text">Enter the 4-digit code above to continue.</div>
      )}
      {error && (
        <div className="invalid-feedback d-block" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
