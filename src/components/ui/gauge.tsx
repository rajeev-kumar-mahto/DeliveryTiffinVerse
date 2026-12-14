import { useEffect, useState } from "react";

export type GaugeTone = "primary" | "success" | "warning" | "danger" | "info";

const TONE_COLOR: Record<GaugeTone, string> = {
  primary: "#1f2937",
  success: "var(--tblr-success, #2fb344)",
  warning: "var(--tblr-warning, #f59f00)",
  danger: "var(--tblr-danger, #d63939)",
  info: "var(--tblr-info, #4299e1)",
};

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function Gauge({
  value,
  label,
  size = 140,
  tone = "primary",
}: {
  value: number;
  label?: string;
  size?: number;
  tone?: GaugeTone;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  const reducedMotion = useReducedMotion();
  const [shown, setShown] = useState(reducedMotion ? clamped : 0);
  useEffect(() => {
    if (reducedMotion) {
      setShown(clamped);
      return;
    }
    const frame = requestAnimationFrame(() => setShown(clamped));
    return () => cancelAnimationFrame(frame);
  }, [clamped, reducedMotion]);
  const radius = 52;
  const arcLength = Math.PI * radius;
  const offset = arcLength * (1 - shown / 100);
  return (
    <div
      className="d-inline-flex flex-column align-items-center"
      role="meter"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? "Gauge"}
    >
      <svg
        width={size}
        height={size / 2 + 24}
        viewBox="0 0 120 72"
        aria-hidden="true"
      >
        <path
          d="M 8 64 A 52 52 0 0 1 112 64"
          fill="none"
          stroke="#1f2937"
          strokeOpacity={0.15}
          strokeWidth={10}
          strokeLinecap="round"
        />
        <path
          d="M 8 64 A 52 52 0 0 1 112 64"
          fill="none"
          stroke={TONE_COLOR[tone]}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={arcLength}
          strokeDashoffset={offset}
          style={{
            transition: reducedMotion
              ? "none"
              : "stroke-dashoffset 0.6s ease",
          }}
        />
        <text
          x={60}
          y={58}
          textAnchor="middle"
          fontSize={20}
          fontWeight={700}
          fill="var(--tblr-body-color, #1f2937)"
        >
          {clamped}%
        </text>
      </svg>
      {label && (
        <span className="small text-muted text-center mt-1">{label}</span>
      )}
    </div>
  );
}
