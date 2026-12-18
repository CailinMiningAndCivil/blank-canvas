import { STARTER_BUNDLE_PRICING, formatAud, starterBundleBalance } from "@/lib/starterBundlePricing";

const rows = [
  { label: "Course fee", amount: formatAud(STARTER_BUNDLE_PRICING.total), note: "All three machine tickets" },
  { label: "Deposit", amount: formatAud(STARTER_BUNDLE_PRICING.deposit), note: "Payable upon booking" },
  { label: "Remaining balance", amount: formatAud(starterBundleBalance()), note: "Payable on the training day, including the $50 fuel surcharge" },
  { label: "Fuel surcharge", amount: formatAud(STARTER_BUNDLE_PRICING.fuelSurcharge), note: "Additional fee on top of the course cost" },
];

/** Pricing summary shared by both Starter Bundle ad landing pages. */
export const StarterBundlePricing = ({ className = "" }: { className?: string }) => (
  <div id="pricing" className={`scroll-mt-24 ${className}`}>
    <h3 className="font-display text-2xl font-bold md:text-3xl">
      Pricing &amp; <span className="text-primary">payment</span>
    </h3>
    <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
      {rows.map((r) => (
        <div key={r.label} className="sb-dark flex flex-col rounded-xl px-4 py-4 shadow-md">
          <dt className="text-sm font-semibold">{r.label}</dt>
          <dd className="mt-1 font-display text-3xl font-bold text-primary sm:text-4xl">{r.amount}</dd>
          <dd className="mt-1 text-xs sm:text-sm">{r.note}</dd>
        </div>
      ))}
    </dl>
    <p className="mt-4 text-lg font-semibold">
      Total payable: {formatAud(STARTER_BUNDLE_PRICING.total + STARTER_BUNDLE_PRICING.fuelSurcharge)} (including fuel surcharge)
    </p>
  </div>
);
