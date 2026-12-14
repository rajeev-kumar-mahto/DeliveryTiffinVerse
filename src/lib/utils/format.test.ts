import { describe, expect, it } from "vitest";
import { formatCount } from "@/lib/utils/format";

describe("formatCount", () => {
  it("renders 0–9 as-is", () => {
    expect(formatCount(0)).toBe("0");
    expect(formatCount(1)).toBe("1");
    expect(formatCount(9)).toBe("9");
  });

  it('caps 10+ as "9+"', () => {
    expect(formatCount(10)).toBe("9+");
    expect(formatCount(42)).toBe("9+");
  });

  it("clamps negatives to 0", () => {
    expect(formatCount(-3)).toBe("0");
  });
});
