import { decorateBookingUrl } from "@/lib/bookingTracking";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { serviceSchema } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { HeroImage } from "@/components/ui/hero-image";
import { CheckCircle, Clock, Award, Users, Banknote, HelpCircle, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { BookLink } from "@/components/BookLink";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import wheelloaderHero from "@/assets/photos/wheelloader-hero.jpg";
import wheelloaderTraining from "@/assets/photos/wheelloader-training.jpg";
import { DiscoveryCallButton } from "@/components/DiscoveryCallButton";

const courseOptions = [
  {
    title: "Short Course",
    duration: "2 hours initial",
    price: "$650",
    description: "Quick certification with nationally recognised qualification",
    bookingUrl: "https://live.cailintraining.com.au/short_course_wheel_loader-book",
    highlight: false,
  },
  {
    title: "Full Training",
    duration: "Unlimited hours",
    price: "$2,500",
    description: "1:1 training on a live mine site until you're confident",
    bookingUrl: "https://live.cailintraining.com.au/loader_day_course",
    highlight: true,
    badge: "RECOMMENDED",
  },
  {
    title: "RPL Assessment",
    duration: "Assessment only",
    price: "$350*",
    description: "For experienced operators needing certification",
    bookingUrl: "https://live.cailintraining.com.au/rpl_voc-wheel_loader-book",
    highlight: false,
  },
];

const skills = [
  "Safe start-up and shutdown procedures",
  "Pre-operational checks and maintenance",
  "Loading trucks and stockpiling",
  "Material handling and placement",
  "Operating in confined spaces",
  "Working safely around personnel",
];

const faqs = [
  {
    question: "What qualification will I receive?",
    answer: "You'll receive a nationally recognised Statement of Attainment for RIIMPO304E (Conduct front end loader operations).",
  },
  {
    question: "Do I need prior experience?",
    answer: "No prior experience is required for our full training program. For RPL assessment, you'll need to demonstrate existing competency from previous work experience.",
  },
  {
    question: "How long does training take?",
    answer: "Our $650 course takes 2 hours initial. Full training with unlimited hours continues until you're confident and competent — there's no rushed timeframe.",
  },
  {
    question: "What industries use wheel loaders?",
    answer: "Wheel loaders are essential in mining, civil construction, quarrying, landscaping, and logistics. It's one of the most versatile and in-demand machine tickets.",
  },
];

const WheelLoader = () => {
  return (
    <Layout>
      <SEO
        title="Front End Loader Training Perth | RIIMPO304E | Cailin"
        description="Get your front end loader ticket in Perth. RIIMPO304E nationally recognised wheel loader training on a live mine site with 1:1 instruction."
        path="/courses/wheel-loader"
        jsonLd={serviceSchema({
          name: "Front End Loader Training (RIIMPO304E)",
          description: "Nationally recognised RIIMPO304E wheel loader training in Perth with 1:1 live mine site instruction.",
          path: "/courses/wheel-loader",
        })}
      />
      {/* Hero Section */}
      <section className="relative py-32 overflow-hidden">
        <HeroImage src={wheelloaderHero} alt="Wheel loader in operation" />
        
        <div className="relative z-10 container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-primary font-medium tracking-widest uppercase mb-4">Machine Training</p>
            <h1 className="font-display text-5xl md:text-6xl text-foreground mb-6">
              Wheel Loader Training Perth
            </h1>
            <p className="text-muted-foreground text-lg mb-4">
              Get certified to operate front-end loaders in mining and civil construction. 
              Nationally recognised qualification included.
            </p>
            <p className="text-xs text-muted-foreground">
              RIIMPO304E
            </p>
          </div>
        </div>
      </section>

      {/* CTF Funding Notice */}
      <section className="py-8 bg-gradient-to-r from-primary/10 to-accent/10 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 text-center md:text-left">
            <Banknote className="w-8 h-8 text-primary shrink-0" />
            <div>
              <p className="text-foreground font-semibold">Government Funding Available</p>
              <p className="text-muted-foreground text-sm">CTF funding may cover your training costs – ask us how</p>
            </div>
            <Button asChild variant="outline" size="sm" className="ml-0 md:ml-4">
              <Link to="/ctf-funding">Learn More</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Course Options */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-4xl text-foreground mb-4">Training Options</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Choose the training path that suits your experience level and goals.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {courseOptions.map((option) => (
              <div
                key={option.title}
                className={`bg-card border rounded-2xl p-6 ${option.highlight ? 'border-primary ring-2 ring-primary/20' : 'border-border'} relative`}
              >
                {option.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-xs font-bold">
                    {option.badge}
                  </div>
                )}
                <div className="text-center mb-4">
                  <h3 className="font-display text-xl text-foreground mb-1">{option.title}</h3>
                  <p className="text-muted-foreground text-sm">{option.duration}</p>
                </div>
                <p className="font-display text-3xl text-primary text-center mb-4">{option.price}</p>
                <p className="text-foreground text-sm text-center mb-4">{option.description}</p>
                {option.title === "Short Course" && (
                  <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/30 rounded-lg p-3 mb-4">
                    <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                    <p className="text-foreground text-xs">
                      Please note: This course does not include Return for Free eligibility. Additional training hours may be required before becoming eligible.
                    </p>
                  </div>
                )}
                <Button asChild variant={option.highlight ? "hero" : "outline"} className="w-full">
                  {option.title === "RPL Assessment" ? (
                    <a href="/rpl#rpl-form">Book Now</a>
                  ) : (
                    <a href={decorateBookingUrl(option.bookingUrl)} target="_blank" rel="noopener">Book Now</a>
                  )}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What You'll Learn */}
      <section className="py-20 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <div>
              <h2 className="font-display text-4xl text-foreground mb-6">What You'll Learn</h2>
              <p className="text-muted-foreground mb-8">
                Our wheel loader training covers all aspects of safe and efficient machine operation, 
                preparing you for real-world roles in civil construction and mining.
              </p>
              <ul className="space-y-4">
                {skills.map((skill) => (
                  <li key={skill} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-foreground">{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <img 
                src={wheelloaderTraining} 
                alt="Wheel loader training session" 
                className="w-full rounded-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Why Cailin */}
      <section className="py-12 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-primary" />
              <span className="text-foreground font-medium">1:1 Training Ratio</span>
            </div>
            <div className="flex items-center gap-3">
              <Award className="w-5 h-5 text-primary" />
              <span className="text-foreground font-medium">RTO 46489</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-primary" />
              <span className="text-foreground font-medium">Live Mine Site Training</span>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-12">
              <HelpCircle className="w-6 h-6 text-primary" />
              <h2 className="font-display text-4xl text-foreground">Frequently Asked Questions</h2>
            </div>
            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="bg-card border border-border rounded-xl px-6"
                >
                  <AccordionTrigger className="text-foreground font-medium text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-secondary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-4xl text-foreground mb-6">
            Ready to Get Your Wheel Loader Ticket?
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
            Start your wheel loader training today with Western Australia's leading operator training provider.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild variant="hero" size="xl">
              <BookLink>
                Book Now
              </BookLink>
            </Button>
            <DiscoveryCallButton asChild>
              <Button variant="outline" size="xl">Free Consultation</Button>
            </DiscoveryCallButton>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default WheelLoader;
