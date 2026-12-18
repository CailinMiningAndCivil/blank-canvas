// Starter Bundle pricing shown on the ad landing pages. The total matches the
// price on /courses/bundles; the balance is always derived, never typed in.
export const STARTER_BUNDLE_PRICING = {
  total: 2500,
  deposit: 1500,
  fuelSurcharge: 50,
} as const;

export const starterBundleBalance = () => STARTER_BUNDLE_PRICING.total + STARTER_BUNDLE_PRICING.fuelSurcharge - STARTER_BUNDLE_PRICING.deposit;

export const formatAud = (amount: number) => `$${amount.toLocaleString("en-AU")}`;
