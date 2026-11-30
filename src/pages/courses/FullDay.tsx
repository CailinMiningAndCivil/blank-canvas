import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { HeroImage } from "@/components/ui/hero-image";
import { CheckCircle, Clock, ArrowRight, RefreshCw, Phone } from "lucide-react";

import fullDayHero from "@/assets/photos/full-day-hero.jpg";
import excavatorTraining1on1 from "@/assets/photos/excavator-training-1on1.jpg";

const returnTimeTable = [
  {
    machine: "Moxy (Articulated Dump Truck)",
    maxTime: "8 hours (1 day)",
    link: null,
  },
  {
    machine: "Excavator",
    maxTime: "16 hours (2 days)",
    link: null,
  },
  {
    machine: "Loader",
    maxTime: "8 hours (1 day)",
    link: null,
  },
  {
    machine: "Roller",
    maxTime: "4 hours (half day)",
    link: "/courses/short-courses",
    linkText: "See Short Course",
  },
  {
    machine: "Watercart",
    maxTime: "4 hours (half day)",
    link: "/courses/short-courses",
    linkText: "See Short Course",
  },
];

const features = [
  "1:1 personal instruction",
  "Live mine site training",
  "Nationally recognised qualification",
  "Unlimited return training*",
];

const FullDay = () => {
  return (
    <Layout>
      <SEO
        title="Full Day Machine Operator Training Perth | Cailin Mining & Civil"
        description="Full day 1:1 machine operator training in Perth on a live mine site. Master one machine with unlimited free returns. Starts at $1,300."
        path="/courses/full-day"
      />
      {/* Hero Section */}
      <section className="relative py-32 overflow-hidden">
        <HeroImage src={fullDayHero} alt="CAT roller on Cailin Mining site" />
        
        <div className="relative z-10 container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-primary font-medium tracking-widest uppercase mb-4">Unlimited Return Training</p>
            <h1 className="font-display text-5xl md:text-6xl text-foreground mb-6">
              Full Day Course
            </h1>
            <p className="text-muted-foreground text-lg mb-8">
              Master any single machine with unlimited return training. Train until you're fully confident 
              and job-ready — no rushing, no time limits.
            </p>
            <div className="inline-block bg-primary/10 px-8 py-4 rounded-xl">
              <span className="text-primary font-display text-4xl block">Starts at $1,300</span>
              <span className="text-foreground text-sm mt-1 block">4 hours — Roller / Watercart</span>
            </div>
          </div>
        </div>
      </section>

      {/* Request Only Notice */}
      <section className="py-8 bg-primary/10 border-y border-primary/20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-primary" />
              <p className="text-foreground font-medium">
                This course is available by request only — contact us to enquire.
              </p>
            </div>
            <a 
              href="tel:0483951501" 
              className="text-primary font-semibold hover:underline"
            >
              0483 951 501
            </a>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Left: Info */}
            <div>
              <h2 className="font-display text-3xl text-foreground mb-6">What's Included</h2>
              <ul className="space-y-4 mb-12">
                {features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Return Policy */}
              <div className="bg-card border border-border rounded-2xl p-6 mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <RefreshCw className="w-6 h-6 text-primary" />
                  <h3 className="font-display text-xl text-foreground">Free Return Policy</h3>
                </div>
                <p className="text-muted-foreground mb-6">
                  With the Full Day course, you can return for free practice sessions up to the maximum 
                  training hours for each machine. Build real experience before your first job.
                </p>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 text-foreground font-display text-sm">Machine</th>
                        <th className="text-left py-3 text-foreground font-display text-sm">Max Free Return Time</th>
                        <th className="py-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {returnTimeTable.map((row) => (
                        <tr key={row.machine} className="border-b border-border/50">
                          <td className="py-3 text-foreground">{row.machine}</td>
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-primary" />
                              <span className="text-muted-foreground">{row.maxTime}</span>
                            </div>
                          </td>
                          <td className="py-3 text-right">
                            {row.link && (
                              <Link 
                                to={row.link}
                                className="inline-flex items-center gap-1 text-primary text-sm hover:underline"
                              >
                                {row.linkText} <ArrowRight className="w-3 h-3" />
                              </Link>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-6 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm text-foreground">
                  <p className="font-semibold mb-1">Please note:</p>
                  <p className="text-muted-foreground">
                    A free return session does not guarantee loading — it really depends on machine availability.
                    You'll receive a confirmation message once you've booked, and a separate confirmation once
                    your session is confirmed.
                  </p>
                </div>
                <p className="text-muted-foreground text-sm mt-4">
                  *Return training is subject to availability and must be booked in advance.
                </p>
                <div className="flex items-start gap-2 bg-primary/10 border border-primary/30 rounded-lg p-3 mt-4">
                  <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-foreground text-xs">
                    This course includes Free Returns.{" "}
                    <Link to="/free-return-policy" className="text-primary underline">
                      Read the Return for Free Policy
                    </Link>
                  </p>
                </div>
              </div>

              {/* Image */}
              <img
                src={excavatorTraining1on1}
                alt="One-on-one excavator training"
                className="w-full rounded-2xl"
              />
            </div>

            {/* Right: CTA Card */}
            <div>
              <div className="bg-card border border-border rounded-2xl p-8 sticky top-28">
                <h3 className="font-display text-2xl text-foreground mb-4">Interested in This Course?</h3>
                <p className="text-muted-foreground mb-6">
                  The Full Day course is available by request only. Get in touch with our team to discuss 
                  your training goals and we'll help you get started.
                </p>

                <div className="space-y-4">
                  <Button asChild variant="hero" size="lg" className="w-full">
                    <Link to="/contact">
                      Contact Us to Enquire
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                  
                  <div className="text-center">
                    <span className="text-muted-foreground text-sm">or call us directly</span>
                  </div>
                  
                  <Button asChild variant="heroOutline" size="lg" className="w-full">
                    <a href="tel:0483951501">
                      <Phone className="w-4 h-4 mr-2" />
                      0483 951 501
                    </a>
                  </Button>
                </div>

                <div className="mt-8 pt-6 border-t border-border">
                  <h4 className="font-display text-lg text-foreground mb-3">Quick Summary</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex justify-between">
                      <span>Price:</span>
                       <span className="text-primary font-semibold">From $1,300</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Duration:</span>
                      <span>Full day + free returns</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Format:</span>
                      <span>1-on-1 training</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Alternative Options */}
      <section className="py-20 bg-secondary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl text-foreground mb-4">Looking for Other Options?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            We have training options for every budget and experience level.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild variant="heroOutline" size="lg">
              <Link to="/courses/short-courses">Short Courses</Link>
            </Button>
            <Button asChild variant="heroOutline" size="lg">
              <Link to="/courses/bundles">Training Bundles</Link>
            </Button>
            <Button asChild variant="hero" size="lg">
              <Link to="/courses">View All Courses</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default FullDay;
