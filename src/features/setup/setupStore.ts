import { create } from "zustand";
import { appConfig } from "@/config/app";
import {
  DEFAULT_FONT,
  DEFAULT_PALETTE,
} from "@/lib/theme";
import { useBrandingStore } from "@/lib/store/branding";
import { useUiStore } from "@/lib/store/ui";

/**
 * First-run setup checklist (/setup). Progress is saved in localStorage
 * (`asb_setup_checklist`) so it survives reloads.
 *
 * Done state is derived from the real app state wherever that is possible
 * (a logo is uploaded, the app name / theme differ from the defaults) and
 * falls back to an explicit "Mark as done" for steps that have no observable
 * state (auth layout is a build-time config choice; API mode is an env var).
 * A step the user likes as-is can always be marked done by hand, so the
 * checklist can reach 5/5 without changing anything.
 */

export const SETUP_STORAGE_KEY = "asb_setup_checklist";

export type SetupStepId = "logo" | "name" | "theme" | "auth" | "api";

export const SETUP_STEP_IDS: SetupStepId[] = [
  "logo",
  "name",
  "theme",
  "auth",
  "api",
];

export const SETUP_STEP_LABELS: Record<SetupStepId, string> = {
  logo: "Upload a logo",
  name: "Set the app name",
  theme: "Pick a theme and palette",
  auth: "Choose the sign-in layout",
  api: "Choose mock or real API",
};

export interface SetupState {
  /** Steps the user explicitly marked done. */
  manualDone: SetupStepId[];
  /** The dashboard "Finish setup" banner was dismissed. */
  bannerDismissed: boolean;
}

export const DEFAULT_SETUP_STATE: SetupState = {
  manualDone: [],
  bannerDismissed: false,
};

function isStepId(value: unknown): value is SetupStepId {
  return (
    typeof value === "string" &&
    (SETUP_STEP_IDS as string[]).includes(value)
  );
}

export function loadSetupState(): SetupState {
  try {
    const raw = localStorage.getItem(SETUP_STORAGE_KEY);
    if (!raw) return DEFAULT_SETUP_STATE;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return DEFAULT_SETUP_STATE;
    }
    const candidate = parsed as Partial<SetupState>;
    return {
      manualDone: Array.isArray(candidate.manualDone)
        ? candidate.manualDone.filter(isStepId)
        : [],
      bannerDismissed: candidate.bannerDismissed === true,
    };
  } catch {
    return DEFAULT_SETUP_STATE;
  }
}

export function saveSetupState(state: SetupState): void {
  try {
    localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable; progress still applies for this session
  }
}

/** Observable signals a step can be derived from — no manual mark needed. */
export interface SetupSignals {
  logoSet: boolean;
  nameCustomised: boolean;
  themeCustomised: boolean;
}

/** Is one step done? Derived state wins; a manual mark covers the rest. */
export function stepIsDone(
  step: SetupStepId,
  state: SetupState,
  signals: SetupSignals,
): boolean {
  if (state.manualDone.includes(step)) return true;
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

export interface SetupProgress {
  done: Record<SetupStepId, boolean>;
  doneCount: number;
  total: number;
  complete: boolean;
}

export function computeSetupProgress(
  state: SetupState,
  signals: SetupSignals,
): SetupProgress {
  const done = Object.fromEntries(
    SETUP_STEP_IDS.map((step) => [step, stepIsDone(step, state, signals)]),
  ) as Record<SetupStepId, boolean>;
  const doneCount = SETUP_STEP_IDS.filter((step) => done[step]).length;
  return {
    done,
    doneCount,
    total: SETUP_STEP_IDS.length,
    complete: doneCount === SETUP_STEP_IDS.length,
  };
}

/** Current observable signals, read from the branding / UI stores. */
export function readSetupSignals(): SetupSignals {
  const branding = useBrandingStore.getState();
  const ui = useUiStore.getState();
  return {
    logoSet: branding.logoUrl !== null,
    nameCustomised: branding.appName !== appConfig.name,
    themeCustomised:
      ui.palette !== DEFAULT_PALETTE ||
      ui.font !== DEFAULT_FONT ||
      ui.theme !== "auto",
  };
}

interface SetupStore extends SetupState {
  toggleStepDone: (step: SetupStepId) => void;
  dismissBanner: () => void;
  resetSetup: () => void;
}

export const useSetupStore = create<SetupStore>()((set, get) => {
  const persist = () => {
    const { manualDone, bannerDismissed } = get();
    saveSetupState({ manualDone, bannerDismissed });
  };
  return {
    ...loadSetupState(),
    toggleStepDone: (step) => {
      const manualDone = get().manualDone.includes(step)
        ? get().manualDone.filter((item) => item !== step)
        : [...get().manualDone, step];
      set({ manualDone });
      persist();
    },
    dismissBanner: () => {
      set({ bannerDismissed: true });
      persist();
    },
    resetSetup: () => {
      set({ ...DEFAULT_SETUP_STATE });
      persist();
    },
  };
});

/** Live checklist progress for the dashboard banner and /setup. */
export function useSetupProgress(): SetupProgress {
  const manualDone = useSetupStore((state) => state.manualDone);
  const logoUrl = useBrandingStore((state) => state.logoUrl);
  const appName = useBrandingStore((state) => state.appName);
  const palette = useUiStore((state) => state.palette);
  const font = useUiStore((state) => state.font);
  const theme = useUiStore((state) => state.theme);
  return computeSetupProgress(
    { manualDone, bannerDismissed: false },
    {
      logoSet: logoUrl !== null,
      nameCustomised: appName !== appConfig.name,
      themeCustomised:
        palette !== DEFAULT_PALETTE ||
        font !== DEFAULT_FONT ||
        theme !== "auto",
    },
  );
}
