import { useEffect, useRef, useState } from "react";

export function CountUp({
  value,
  prefix = "",
  suffix = "",
  durationMs = 800,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
}) {
  const format = (n: number) => n.toLocaleString("en-IN");
  const [current, setCurrent] = useState(0);
  const rafRef = useRef<number>(0);
  useEffect(() => {
    if (
      durationMs <= 0 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setCurrent(value);
      return;
    }
    const start = performance.now();
    const tick = () => {
      // Read the clock inside the callback: jsdom's rAF timestamp and
      // performance.now() disagree, which once produced negative progress.
      const progress = Math.min(1, Math.max(0, (performance.now() - start) / durationMs));
      setCurrent(Math.round(value * progress));
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, durationMs]);
  return (
    <span>
      {prefix}
      {format(current)}
      {suffix}
    </span>
  );
}
