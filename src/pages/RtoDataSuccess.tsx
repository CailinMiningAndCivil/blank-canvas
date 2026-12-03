import { useEffect } from "react";
import { navigateToBooking } from "@/lib/bookingTracking";

const REDIRECT_URL = "https://live.cailintraining.com.au/thankyougeneral";

const RtoDataSuccess = () => {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigateToBooking(REDIRECT_URL);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <meta httpEquiv="refresh" content={`2;url=${REDIRECT_URL}`} />
      <div className="min-h-screen flex items-center justify-center bg-background">
        <h1 className="sr-only">Redirection in Progress</h1>
        <p className="text-lg text-muted-foreground animate-pulse">Redirecting to thank you page...</p>
      </div>
    </>
  );
};

export default RtoDataSuccess;
