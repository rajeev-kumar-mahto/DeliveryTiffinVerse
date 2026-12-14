import { useCallback, useEffect, useState } from "react";

/**
 * Gov text-size controls (A− / A / A+), same pattern as the SugarMill
 * GovStrip: three steps applied to `document.documentElement` font-size and
 * persisted in localStorage, so the choice survives reloads and applies to
 * every page, not just the gov auth pages.
 */
export const GOV_FONT_SIZES = [0.875, 1, 1.125] as const;
export const GOV_FONT_SIZE_LABELS = ["A−", "A", "A+"] as const;
export const GOV_FONT_SIZE_KEY = "asb_font_size";

export function loadGovFontSizeIndex(): number {
  try {
    const saved = Number(localStorage.getItem(GOV_FONT_SIZE_KEY));
    if (Number.isInteger(saved) && saved >= 0 && saved < GOV_FONT_SIZES.length)
      return saved;
  } catch {
    // storage unavailable; fall through to the default size
  }
  return 1;
}

export function applyGovFontSize(index: number): void {
  document.documentElement.style.fontSize = `${GOV_FONT_SIZES[index]! * 100}%`;
}

export function useGovFontSize() {
  const [fontIdx, setFontIdxState] = useState(loadGovFontSizeIndex);

  useEffect(() => {
    applyGovFontSize(fontIdx);
    try {
      localStorage.setItem(GOV_FONT_SIZE_KEY, String(fontIdx));
    } catch {
      // storage unavailable; size still applies for this session
    }
  }, [fontIdx]);

  const setFontIdx = useCallback(
    (index: number) => {
      if (index >= 0 && index < GOV_FONT_SIZES.length) setFontIdxState(index);
    },
    [],
  );

  return { fontIdx, setFontIdx };
}
