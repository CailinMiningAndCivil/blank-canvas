import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { SEO } from "@/components/SEO";
import { trackEnquiryConfirmed } from "@/lib/landingTracking";
import cailinLogo from "@/assets/cailin-logo.svg";
import { TrainingBookButton, TRAINING_FORM_NAME, TRAINING_LANDING_ID } from "./StarterBundleTraining";
import "./starter-bundle-landing.css";

/** Shown after the enquiry form redirects here on a successful submission. */
const StarterBundleTrainingThankYou = () => {
  useEffect(() => {
    trackEnquiryConfirmed(TRAINING_LANDING_ID, TRAINING_FORM_NAME);
  }, []);

  return (
    <div className="sb-dark flex min-h-screen flex-col font-body">
      <SEO
        title="Enquiry Received | Starter Bundle | Cailin Mining & Civil"
        description="Thanks for your Starter Bundle enquiry. Our team will be in touch shortly."
        path="/starter-bundle-training/thank-you"
      />
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <header className="border-b border-border/60">
        <div className="container mx-auto px-4 py-3">
          <img src={cailinLogo} alt="Cailin Mining & Civil" className="h-10 w-auto sm:h-12" />
        </div>
      </header>
      <main className="container mx-auto flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <CheckCircle className="h-16 w-16 text-primary" aria-hidden="true" />
        <h1 className="mt-6 font-display text-4xl font-bold md:text-5xl">Thanks, we've got your enquiry</h1>
        <p className="mt-4 max-w-xl text-lg">
          Our team will be in touch shortly with Starter Bundle information, dates and pricing. Ready to lock in a
          date now?
        </p>
        <TrainingBookButton placement="thank_you" className="mt-8 px-8 text-lg" />
        <Link to="/starter-bundle-training" className="mt-6 text-sm underline underline-offset-2 hover:text-primary">
          Back to the Starter Bundle
        </Link>
      </main>
      <p className="border-t border-border/60 px-4 py-4 text-center text-sm">
        Cailin Mining &amp; Civil delivers training on behalf of Cailin Training (RTO number 46489).
      </p>
    </div>
  );
};

export default StarterBundleTrainingThankYou;
