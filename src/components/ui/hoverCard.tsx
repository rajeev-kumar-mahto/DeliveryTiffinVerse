import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export function HoverCard({
  trigger,
  children,
}: {
  trigger: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLSpanElement>(null);
  // The panel is always rendered (opacity 0 when closed), so an unclamped
  // panel near the right edge extends the document — at 360px it pushed
  // scrollWidth to 383. Shift it left so it stays inside the viewport.
  const [shift, setShift] = useState(0);
  useLayoutEffect(() => {
    const clamp = () => {
      const panel = panelRef.current;
      const anchor = ref.current;
      if (!panel || !anchor) return;
      const anchorRect = anchor.getBoundingClientRect();
      const width = panel.offsetWidth;
      let next = 0;
      const right = anchorRect.left + width;
      if (right > window.innerWidth - 8) next = window.innerWidth - 8 - right;
      if (anchorRect.left + next < 8) next = 8 - anchorRect.left;
      setShift(next);
    };
    clamp();
    window.addEventListener("resize", clamp);
    return () => window.removeEventListener("resize", clamp);
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node))
        setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open ]);
  return (
    <span className="asb-hover-card d-inline-block" data-open={open} ref={ref}>
      <span
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpen((value) => !value);
          }
        }}
      >
        {trigger}
      </span>
      <span
        className="asb-hover-card-panel"
        role="dialog"
        ref={panelRef}
        style={shift !== 0 ? { left: shift } : undefined}
      >
        {children}
      </span>
    </span>
  );
}
