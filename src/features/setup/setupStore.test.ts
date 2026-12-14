import { describe, expect, it, beforeEach } from "vitest";
import {
  SETUP_STORAGE_KEY,
  computeSetupProgress,
  loadSetupState,
  saveSetupState,
  stepIsDone,
  useSetupStore,
  type SetupSignals,
  type SetupState,
} from "@/features/setup/setupStore";

const NO_SIGNALS: SetupSignals = {
  logoSet: false,
  nameCustomised: false,
  themeCustomised: false,
};

const EMPTY: SetupState = { manualDone: [], bannerDismissed: false };

describe("setup checklist store", () => {
  beforeEach(() => {
    localStorage.clear();
    useSetupStore.getState().resetSetup();
  });

  it("round-trips manual progress and the banner flag through localStorage", () => {
    const state: SetupState = {
      manualDone: ["auth", "api"],
      bannerDismissed: true,
    };
    saveSetupState(state);
    expect(JSON.parse(localStorage.getItem(SETUP_STORAGE_KEY)!)).toEqual(state);
    expect(loadSetupState()).toEqual(state);
  });

  it("falls back to empty state on corrupt or missing storage", () => {
    expect(loadSetupState()).toEqual(EMPTY);
    localStorage.setItem(SETUP_STORAGE_KEY, "{broken");
    expect(loadSetupState()).toEqual(EMPTY);
    localStorage.setItem(
      SETUP_STORAGE_KEY,
      JSON.stringify({ manualDone: ["auth", "nope"], bannerDismissed: "yes" }),
    );
    expect(loadSetupState()).toEqual({
      manualDone: ["auth"],
      bannerDismissed: false,
    });
  });

  it("toggles a step done and back, persisting each change", () => {
    const store = useSetupStore.getState();
    store.toggleStepDone("api");
    expect(useSetupStore.getState().manualDone).toEqual(["api"]);
    expect(
      JSON.parse(localStorage.getItem(SETUP_STORAGE_KEY)!).manualDone,
    ).toEqual(["api"]);
    useSetupStore.getState().toggleStepDone("api");
    expect(useSetupStore.getState().manualDone).toEqual([]);
  });

  it("dismisses the dashboard banner and persists it", () => {
    expect(useSetupStore.getState().bannerDismissed).toBe(false);
    useSetupStore.getState().dismissBanner();
    expect(useSetupStore.getState().bannerDismissed).toBe(true);
    expect(
      JSON.parse(localStorage.getItem(SETUP_STORAGE_KEY)!).bannerDismissed,
    ).toBe(true);
  });

  it("resets the checklist to empty", () => {
    useSetupStore.getState().toggleStepDone("auth");
    useSetupStore.getState().dismissBanner();
    useSetupStore.getState().resetSetup();
    expect(useSetupStore.getState()).toMatchObject(EMPTY);
  });
});

describe("setup checklist progress", () => {
  it("starts at 0 of 5 with nothing done", () => {
    const progress = computeSetupProgress(EMPTY, NO_SIGNALS);
    expect(progress.doneCount).toBe(0);
    expect(progress.total).toBe(5);
    expect(progress.complete).toBe(false);
    expect(progress.done).toEqual({
      logo: false,
      name: false,
      theme: false,
      auth: false,
      api: false,
    });
  });

  it("derives logo, name and theme steps from real app state", () => {
    expect(
      stepIsDone("logo", EMPTY, { ...NO_SIGNALS, logoSet: true }),
    ).toBe(true);
    expect(
      stepIsDone("name", EMPTY, { ...NO_SIGNALS, nameCustomised: true }),
    ).toBe(true);
    expect(
      stepIsDone("theme", EMPTY, { ...NO_SIGNALS, themeCustomised: true }),
    ).toBe(true);
    // Auth and API have no observable state — only a manual mark counts.
    expect(stepIsDone("auth", EMPTY, { ...NO_SIGNALS, logoSet: true })).toBe(
      false,
    );
    expect(stepIsDone("api", EMPTY, { ...NO_SIGNALS, logoSet: true })).toBe(
      false,
    );
  });

  it("counts derived and manual steps together", () => {
    const progress = computeSetupProgress(
      { manualDone: ["auth", "api"], bannerDismissed: false },
      { logoSet: true, nameCustomised: false, themeCustomised: true },
    );
    expect(progress.done).toEqual({
      logo: true,
      name: false,
      theme: true,
      auth: true,
      api: true,
    });
    expect(progress.doneCount).toBe(4);
    expect(progress.complete).toBe(false);
  });

  it("is complete at 5 of 5", () => {
    const progress = computeSetupProgress(
      { manualDone: ["auth", "api"], bannerDismissed: false },
      { logoSet: true, nameCustomised: true, themeCustomised: true },
    );
    expect(progress.doneCount).toBe(5);
    expect(progress.complete).toBe(true);
  });
});
