import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowRight, Award, CalendarDays, Check, Contact, Layers, MapPin, Users } from "lucide-react";
import { SEO } from "@/components/SEO";
import { StarterBundlePricing } from "@/components/landing/StarterBundlePricing";
import { decorateBookingUrl } from "@/lib/bookingTracking";
import { markLandingVisit, trackBookingClick } from "@/lib/landingTracking";
import cailinLogo from "@/assets/cailin-logo.svg";
import heroTruck from "@/assets/photos/dumptruck-hero-branded.jpg";
import studentPortrait from "@/assets/photos/trainee-placed-success.jpg";
import moxyImg from "@/assets/photos/articulated-dumptruck.jpg";
import rollerImg from "@/assets/photos/roller-new.jpg";
import watercartImg from "@/assets/photos/watercart-new.jpg";
import "./starter-bundle-landing.css";

export const STARTER_LANDING_ID = "starter-bundle-booking";
export const STARTER_BOOKING_URL = "https://live.cailintraining.com.au/starter_bundle_moxy_roller_watercart";
export const STARTER_FORM_NAME = "Starter Bundle – Landing Page 1 – Enquiry Form";
const FORM_ID = "LQwl4183JCbBhi9wkh6Y";
const FORM_SCRIPT = "https://link.cailinminingcivil.com/js/form_embed.js";

const tickets = ["Moxy (Dump Truck)", "Roller (Compactor)", "Watercart"];

const units = [
  { code: "RIIMPO337E", name: "Conduct articulated haul truck operations", image: moxyImg, alt: "Cailin articulated dump truck (Moxy) on the training site" },
  { code: "RIIMPO317F", name: "Conduct roller operations", image: rollerImg, alt: "Roller compacting ground on the Cailin training site" },
  { code: "RIIMPO206D", name: "Conduct bulk water truck operations", image: watercartImg, alt: "Cailin Mining & Civil watercart on the training site" },
];

const details = [
  { icon: MapPin, label: "Location", text: "411–423 Caraban Road, Caraban WA 6041" },
  {
    icon: CalendarDays,
    label: "Duration",
    text: "One day bundle: half day Moxy, 1.5–2 hours each watercart and roller; one day per unit recommended.",
  },
  {
    icon: Contact,
    label: "Prerequisites",
    text: "Driver licence (manual and HR not required), fluent English, basic driving ability, understand directions to facility.",
  },
  {
    icon: Layers,
    label: "Inclusions",
    text: "One-to-one practical training with your own trainer, online theory, 1:1 coaching calls with Niamh, free resume and Free Returns (limited time offer).",
  },
  {
    icon: Award,
    label: "Certification",
    text: "Following successful practical and theory assessments, email 3–7 days, physical card around 14 days.",
  },
];

export const BookButton = ({ placement, className = "" }: { placement: string; className?: string }) => (
  <a
    href={decorateBookingUrl(STARTER_BOOKING_URL)}
    target="_blank"
    rel="noopener"
    onClick={() => trackBookingClick(STARTER_LANDING_ID, placement)}
    className={`inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-display font-semibold text-primary-foreground shadow-lg transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
  >
    View Dates &amp; Book <ArrowRight className="h-4 w-4" aria-hidden="true" />
  </a>
);

const StarterBundleLanding = () => {
  useEffect(() => {
    markLandingVisit(STARTER_LANDING_ID);
    if (document.querySelector(`script[src="${FORM_SCRIPT}"]`)) return;
    const script = document.createElement("script");
    script.src = FORM_SCRIPT;
    script.type = "text/javascript";
    document.body.appendChild(script);
  }, []);

  return (
    <div className="sb-dark min-h-screen overflow-x-hidden font-body">
      <SEO
        title="Heavy Machinery Starter Bundle | Moxy, Roller & Watercart | Cailin Mining & Civil"
        description="Get your Moxy, Roller and Watercart tickets in one practical package on a live site north of Perth. Enquire or view dates and book."
        path="/starter-bundle-booking"
      />
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Header */}
      <header className="sb-dark sticky top-0 z-40 border-b border-border/60">
        <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-3">
          <img src={cailinLogo} alt="Cailin Mining & Civil" className="h-10 w-auto sm:h-12" />
          <nav aria-label="On this page" className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#included" className="hover:text-primary">What's included</a>
            <a href="#details" className="hover:text-primary">Course details</a>
            <a href="#enquire" className="border-b-2 border-primary pb-1">Enquire</a>
          </nav>
          <BookButton placement="header" className="px-4 py-2 text-sm" />
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative">
          <div className="absolute inset-0">
            <img src={heroTruck} alt="Cailin Mining & Civil articulated dump truck on a live site" className="h-full w-full object-cover" loading="eager" />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/75 to-background/30" />
          </div>
          <div className="container relative mx-auto grid gap-8 px-4 py-10 md:grid-cols-2 md:py-14 lg:grid-cols-[1.1fr_0.9fr_1fr] lg:gap-6">
            <div className="self-center">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary bg-primary/15 px-4 py-1.5 font-display text-sm font-semibold sm:text-base">
                <Users className="h-4 w-4 text-primary" aria-hidden="true" /> One-to-one practical training
              </p>
              <h1 className="font-display font-bold leading-none">
                <span className="block text-2xl sm:text-3xl">Heavy Machinery</span>
                <span className="mt-1 block text-6xl sm:text-7xl">Starter</span>
                <span className="block text-6xl text-primary sm:text-7xl">Bundle</span>
              </h1>
              <p className="mt-5 max-w-sm text-lg font-medium">
                One-to-one practical training on real machines, with three in-demand machine tickets in one package.
              </p>
              <ul className="mt-5 space-y-3">
                {tickets.map((t) => (
                  <li key={t} className="flex items-center gap-3 text-lg font-medium">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-7">
                <BookButton placement="hero" className="w-full px-7 py-4 text-lg sm:w-auto" />
                <p className="mt-2 text-sm">Ready to go? Pick your date and book online.</p>
              </div>
            </div>

            <div className="relative hidden lg:block">
              <img
                src={studentPortrait}
                alt="Smiling Cailin student in a hard hat at the controls"
                className="sb-portrait absolute -inset-y-10 left-1/2 h-[calc(100%+5rem)] md:-inset-y-14 md:h-[calc(100%+7rem)] w-[130%] max-w-none -translate-x-1/2 object-cover object-top"
              />
            </div>

            <div id="enquire" className="sb-dark scroll-mt-24 self-start rounded-2xl border border-border p-5 shadow-2xl sm:p-6">
              <h2 className="font-display text-3xl font-bold text-primary">Enquire now</h2>
              <p className="mt-2 text-sm text-foreground">
                Get course information, dates and pricing for the Starter Bundle.
              </p>
              <div className="-mx-2 mt-2">
                <iframe
                  src={`https://link.cailinminingcivil.com/widget/form/${FORM_ID}`}
                  style={{ width: "100%", minHeight: 479, border: "none", borderRadius: 3 }}
                  id={`inline-${FORM_ID}`}
                  title={STARTER_FORM_NAME}
                  data-layout="{'id':'INLINE'}"
                  data-trigger-type="alwaysShow"
                  data-trigger-value=""
                  data-activation-type="alwaysActivated"
                  data-activation-value=""
                  data-deactivation-type="neverDeactivate"
                  data-deactivation-value=""
                  data-form-name={STARTER_FORM_NAME}
                  data-height="479"
                  data-layout-iframe-id={`inline-${FORM_ID}`}
                  data-form-id={FORM_ID}
                  data-cookie-consent="true"
                  data-cookie-consent-provider="auto"
                  allow="payment; clipboard-read; clipboard-write; autoplay; camera; microphone"
                  sandbox="allow-top-navigation allow-top-navigation-by-user-activation allow-scripts allow-same-origin allow-forms allow-popups"
                />
              </div>
              <div className="mt-3 border-t border-border pt-4 text-center">
                <p className="text-sm">Prefer to book straight away?</p>
                <BookButton placement="enquiry_card" className="mt-2 w-full" />
              </div>
            </div>
          </div>
        </section>

        {/* What's included */}
        <section id="included" className="sb-light scroll-mt-20 pb-4 pt-10 md:pt-12">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl font-bold md:text-4xl">
              What's included in the <span className="text-primary">Starter Bundle</span>
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {units.map((u) => (
                <article key={u.code} className="sb-dark flex flex-col overflow-hidden rounded-xl shadow-md">
                  <img src={u.image} alt={u.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  <div className="flex-1 px-4 py-4 text-center">
                    <h3 className="font-display text-lg font-bold">{u.code}</h3>
                    <p className="text-sm">{u.name}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Course details */}
        <section id="details" className="sb-light scroll-mt-20 py-8 md:py-10">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl font-bold md:text-4xl">Course details</h2>
            <StarterBundlePricing className="mt-5" />
            <dl className="mt-8 border-t border-border">
              {details.map(({ icon: Icon, label, text }) => (
                <div key={label} className="grid grid-cols-[2.5rem_1fr] items-center gap-x-4 gap-y-1 border-b border-border py-3 md:grid-cols-[2.5rem_11rem_1fr]">
                  <Icon className="h-8 w-8 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  <dt className="font-display text-lg font-bold">{label}</dt>
                  <dd className="col-span-2 text-sm text-foreground md:col-span-1 md:text-base">{text}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex justify-center">
              <BookButton placement="course_details" className="px-8 text-lg" />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="sb-light">
        <div className="container mx-auto px-4 pb-6">
          <nav aria-label="Terms and policies" className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 rounded-lg bg-secondary px-4 py-3 text-sm font-semibold text-primary">
            <Link to="/termsandconditions" className="underline underline-offset-2">Refund terms</Link>
            <Link to="/free-return-policy" className="underline underline-offset-2">Free returns terms</Link>
            <Link to="/privacypolicy" className="underline underline-offset-2">Privacy</Link>
            <Link to="/faq" className="underline underline-offset-2">Student information</Link>
          </nav>
        </div>
        <p className="sb-dark px-4 py-4 text-center text-sm">
          Cailin Mining &amp; Civil delivers training on behalf of Cailin Training (RTO number 46489).
        </p>
      </footer>
    </div>
  );
};

export default StarterBundleLanding;
