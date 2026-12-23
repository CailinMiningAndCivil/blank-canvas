import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowRight, Award, CalendarDays, Check, Contact, HardHat, Layers, MapPin, Users } from "lucide-react";
import { SEO } from "@/components/SEO";
import { StarterBundlePricing } from "@/components/landing/StarterBundlePricing";
import { GoogleReviews } from "@/components/GoogleReviews";
import { decorateBookingUrl } from "@/lib/bookingTracking";
import { markLandingVisit, trackBookingClick } from "@/lib/landingTracking";
import cailinLogo from "@/assets/cailin-logo.svg";
import heroFleet from "@/assets/photos/fleet-lineup-wide.jpg";
import heroMedia from "@/assets/photos/training-1on1-dumptruck.jpg";
import niamhVideo from "@/assets/niamh-starter-bundle-updated.mp4.asset.json";
import whyImg from "@/assets/photos/workers-site-office.jpg";
import moxyImg from "@/assets/photos/articulated-dumptruck.jpg";
import rollerImg from "@/assets/photos/roller-new.jpg";
import watercartImg from "@/assets/photos/watercart-new.jpg";
import { STARTER_BOOKING_URL } from "./StarterBundleLanding";
import "./starter-bundle-landing.css";
import "./starter-bundle-training.css";

export const TRAINING_LANDING_ID = "starter-bundle-training";
export const TRAINING_FORM_NAME = "Starter Bundle – Landing Page 2 – Enquiry Form";
const FORM_ID = "GRSUYRxGAWHWI04ZUTMd";
const FORM_SCRIPT = "https://link.cailinminingcivil.com/js/form_embed.js";

const benefits = [
  { icon: Users, text: ["One-to-one", "practical training"] },
  { icon: Layers, text: ["Three machines", "in one bundle"] },
  { icon: HardHat, text: ["Industry-focused", "skills"] },
  { icon: Award, text: ["Nationally", "recognised"] },
];

const reasons = [
  "One-to-one practical training: your trainer works with you on every machine",
  "Fast-track your training with three machine tickets",
  "Build real, job-ready skills with industry-experienced trainers",
  "Gain the confidence to work on civil and mining sites",
  "Come back and keep building your skills with Free Returns (limited time offer)",
];

const units = [
  { code: "RIIMPO337E", name: "Conduct articulated haul truck operations", image: moxyImg, alt: "Cailin articulated dump truck (Moxy) on the training site" },
  { code: "RIIMPO317F", name: "Conduct roller operations", image: rollerImg, alt: "Roller compacting ground on the Cailin training site" },
  { code: "RIIMPO206D", name: "Conduct bulk water truck operations", image: watercartImg, alt: "Cailin Mining & Civil watercart on the training site" },
];

const included = [
  "One-to-one practical training",
  "Online theory",
  "1:1 coaching calls with Niamh",
  "Free resume",
  "Free Returns (limited time offer)",
];

const details = [
  { icon: MapPin, label: "Location", text: "411–423 Caraban Road, Caraban WA 6041" },
  {
    icon: CalendarDays,
    label: "Duration",
    text: "One day bundle: half day Moxy, 1.5–2 hours each watercart and roller; one day per unit recommended.",
  },
  {
    icon: Award,
    label: "Certification",
    text: "Following successful practical and theory assessments, email 3–7 days, physical card around 14 days.",
  },
  {
    icon: Contact,
    label: "Prerequisites",
    text: "Driver licence (manual and HR not required), fluent English, basic driving ability, understand directions to facility.",
  },
];

export const TrainingBookButton = ({
  placement,
  className = "",
  outline = false,
}: {
  placement: string;
  className?: string;
  outline?: boolean;
}) => (
  <a
    href={decorateBookingUrl(STARTER_BOOKING_URL)}
    target="_blank"
    rel="noopener"
    onClick={() => trackBookingClick(TRAINING_LANDING_ID, placement)}
    className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-display font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      outline
        ? "border-2 border-current hover:border-primary hover:text-primary"
        : "bg-primary text-primary-foreground shadow-lg hover:bg-accent"
    } ${className}`}
  >
    View Dates &amp; Book {!outline && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
  </a>
);

const EnquireButton = ({ className = "" }: { className?: string }) => (
  <a
    href="#enquire"
    onClick={(e) => {
      e.preventDefault();
      document.getElementById("enquire")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }}
    className={`inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-display font-semibold text-primary-foreground shadow-lg transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
  >
    Enquire Now <ArrowRight className="h-4 w-4" aria-hidden="true" />
  </a>
);

const StarterBundleTraining = () => {
  useEffect(() => {
    markLandingVisit(TRAINING_LANDING_ID);
    if (document.querySelector(`script[src="${FORM_SCRIPT}"]`)) return;
    const script = document.createElement("script");
    script.src = FORM_SCRIPT;
    script.type = "text/javascript";
    document.body.appendChild(script);
  }, []);

  return (
    <div className="sb-dark min-h-screen overflow-x-clip font-body">
      <SEO
        title="Change Your Career with the Starter Bundle | Moxy, Roller & Watercart | Cailin Mining & Civil"
        description="Build practical skills and gain your Moxy, Roller and Watercart tickets on a live site north of Perth. Enquire or view dates and book."
        path="/starter-bundle-training"
      />
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Header */}
      <header className="sb-dark sticky top-0 z-40 border-b border-border/60">
        <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-3">
          <img src={cailinLogo} alt="Cailin Mining & Civil" className="h-10 w-auto sm:h-12" />
          <nav aria-label="On this page" className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#why" className="hover:text-primary">Why choose us</a>
            <a href="#details" className="hover:text-primary">Course details</a>
            <a href="#enquire" className="border-b-2 border-primary pb-1">Enquire</a>
          </nav>
          <TrainingBookButton placement="header" className="px-4 py-2 text-sm" />
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative">
          <div className="absolute inset-0">
            <img src={heroFleet} alt="Cailin Mining & Civil machines lined up on the training site" className="h-full w-full object-cover" loading="eager" />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/40" />
          </div>
          <div className="container relative mx-auto grid items-center gap-8 px-4 py-10 md:py-14 lg:grid-cols-2">
            <div>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary bg-primary/15 px-4 py-1.5 font-display text-sm font-semibold sm:text-base">
                <Users className="h-4 w-4 text-primary" aria-hidden="true" /> One-to-one practical training
              </p>
              <h1 className="font-display font-bold leading-tight">
                <span className="block text-3xl sm:text-4xl">Change your career.</span>
                <span className="block text-3xl sm:text-4xl">Get job-ready with the</span>
                <span className="block text-5xl text-primary sm:text-6xl">Starter Bundle.</span>
              </h1>
              <p className="mt-5 max-w-md text-lg">
                Train one-to-one with an experienced trainer on real machines, build your confidence and gain three
                machine tickets for the civil construction and mining industry.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <EnquireButton />
                <TrainingBookButton placement="hero" outline />
              </div>
            </div>
            <figure className="overflow-hidden rounded-2xl border-2 border-foreground/80 shadow-2xl">
              <div>
                <video
                  src={niamhVideo.url}
                  poster={heroMedia}
                  controls
                  playsInline
                  preload="none"
                  aria-label="Niamh introduces the Starter Bundle"
                  className="aspect-video w-full bg-black object-contain"
                />
                <figcaption className="bg-background px-5 py-4">
                  <span className="block border-l-4 border-primary pl-3">
                    <span className="block font-display text-lg font-semibold">Hear from Niamh</span>
                    <span className="block text-sm">Watch our Starter Bundle introduction</span>
                  </span>
                </figcaption>
              </div>
            </figure>
          </div>
        </section>

        {/* Benefits strip */}
        <section className="sb-light border-b border-border py-5" aria-label="Training benefits">
          <ul className="container mx-auto grid grid-cols-2 gap-x-4 gap-y-5 px-4 md:grid-cols-4 md:divide-x md:divide-border">
            {benefits.map(({ icon: Icon, text }) => (
              <li key={text[0]} className="flex items-center justify-center gap-3 px-2">
                <Icon className="h-9 w-9 shrink-0 text-primary" strokeWidth={1.5} aria-hidden="true" />
                <span className="font-display text-sm font-semibold leading-tight sm:text-base">
                  {text[0]}
                  <br />
                  {text[1]}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Why choose */}
        <section id="why" className="sb-light scroll-mt-20">
          <div className="grid md:grid-cols-[2fr_3fr]">
            <div className="sbt-slant bg-primary">
              <img src={whyImg} alt="Cailin students in hi-vis heading onto the training site" loading="lazy" className="sbt-slant-img h-56 w-full object-cover md:h-full md:min-h-[17rem]" />
            </div>
            <div className="px-4 py-8 md:px-8 md:py-10">
              <h2 className="font-display text-3xl font-bold md:text-4xl">
                Why choose the <span className="text-primary">Starter Bundle?</span>
              </h2>
              <ul className="mt-5 space-y-3">
                {reasons.map((r) => (
                  <li key={r} className="flex items-start gap-3 text-base md:text-lg">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-primary" strokeWidth={3} aria-hidden="true" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Genuine student reviews (live Google Reviews feed) */}
        <div className="sb-light [&>section]:py-10">
          <GoogleReviews />
        </div>

        {/* Course details */}
        <section id="details" className="sb-light scroll-mt-20 py-8 md:py-10">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl font-bold md:text-4xl">Course details</h2>
            <div className="mt-6 grid gap-5 lg:grid-cols-[3fr_1.4fr]">
              <div className="grid gap-5 sm:grid-cols-3">
                {units.map((u) => (
                  <article key={u.code} className="sb-dark flex flex-col overflow-hidden rounded-xl shadow-md">
                    <img src={u.image} alt={u.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                    <div className="flex-1 px-3 py-3 text-center">
                      <h3 className="font-display text-lg font-bold">{u.code}</h3>
                      <p className="text-sm">{u.name}</p>
                    </div>
                  </article>
                ))}
              </div>
              <div className="rounded-xl bg-primary/10 p-5">
                <h3 className="font-display text-2xl font-bold text-primary">What's included?</h3>
                <ul className="mt-3 space-y-2">
                  {included.map((i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-primary" strokeWidth={3} aria-hidden="true" />
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <StarterBundlePricing className="mt-8" />

            <dl className="mt-8 grid gap-x-10 border-t border-border md:grid-cols-2">
              {details.map(({ icon: Icon, label, text }) => (
                <div key={label} className="grid grid-cols-[2.25rem_1fr] items-center gap-x-4 gap-y-1 border-b border-border py-3 lg:grid-cols-[2.25rem_8rem_1fr]">
                  <Icon className="h-8 w-8 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  <dt className="font-display text-lg font-bold">{label}</dt>
                  <dd className="col-span-2 text-sm text-foreground lg:col-span-1">{text}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <EnquireButton className="px-8 text-lg" />
              <TrainingBookButton placement="course_details" outline className="px-8 text-lg" />
            </div>
          </div>
        </section>

        {/* Enquiry form */}
        <section id="enquire" className="sb-dark scroll-mt-20 border-t-4 border-primary py-10 md:py-14">
          <div className="container mx-auto grid items-start gap-8 px-4 lg:grid-cols-2">
            <div className="lg:pt-6">
              <h2 className="font-display text-4xl font-bold md:text-5xl">
                Got questions? <span className="text-primary">Enquire now</span>
              </h2>
              <p className="mt-4 max-w-md text-lg">
                Tell us a little about yourself and our team will be in touch with Starter Bundle information, dates
                and pricing.
              </p>
              <p className="mt-6 text-sm">Already made up your mind?</p>
              <TrainingBookButton placement="enquiry_section" outline className="mt-2" />
            </div>
            <div className="rounded-2xl border border-border p-3 shadow-2xl sm:p-5">
              <iframe
                src={`https://link.cailinminingcivil.com/widget/form/${FORM_ID}`}
                style={{ width: "100%", minHeight: 479, border: "none", borderRadius: 3 }}
                id={`inline-${FORM_ID}`}
                title={TRAINING_FORM_NAME}
                data-layout="{'id':'INLINE'}"
                data-trigger-type="alwaysShow"
                data-trigger-value=""
                data-activation-type="alwaysActivated"
                data-activation-value=""
                data-deactivation-type="neverDeactivate"
                data-deactivation-value=""
                data-form-name={TRAINING_FORM_NAME}
                data-height="479"
                data-layout-iframe-id={`inline-${FORM_ID}`}
                data-form-id={FORM_ID}
                data-cookie-consent="true"
                data-cookie-consent-provider="auto"
                allow="payment; clipboard-read; clipboard-write; autoplay; camera; microphone"
                sandbox="allow-top-navigation allow-top-navigation-by-user-activation allow-scripts allow-same-origin allow-forms allow-popups"
              />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="sb-light">
        <div className="container mx-auto px-4 py-6">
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

export default StarterBundleTraining;
