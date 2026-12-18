import { describe, expect, it } from "bun:test";
import { STARTER_BUNDLE_PRICING, formatAud, starterBundleBalance } from "./starterBundlePricing";

describe("Starter Bundle pricing", () => {
  it("shows the $2,500 total used on the bundles page", () => {
    expect(formatAud(STARTER_BUNDLE_PRICING.total)).toBe("$2,500");
  });
  it("asks for a $1,500 deposit and a $50 fuel surcharge", () => {
    expect(formatAud(STARTER_BUNDLE_PRICING.deposit)).toBe("$1,500");
    expect(formatAud(STARTER_BUNDLE_PRICING.fuelSurcharge)).toBe("$50");
  });
  it("leaves a $1,050 balance including fuel surcharge after the deposit", () => {
    expect(formatAud(starterBundleBalance())).toBe("$1,050");
  });
  it("charges $2,550 in total including fuel surcharge", () => {
    expect(formatAud(STARTER_BUNDLE_PRICING.total + STARTER_BUNDLE_PRICING.fuelSurcharge)).toBe("$2,550");
  });
});
