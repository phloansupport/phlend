import LandingNav from "@/components/landing/LandingNav";
import LandingHero from "@/components/landing/LandingHero";
import StatsStrip from "@/components/landing/StatsStrip";
import HowItWorks from "@/components/landing/HowItWorks";
import LimitEstimator from "@/components/landing/LimitEstimator";
import FeatureGrid from "@/components/landing/FeatureGrid";
import SecuritySection from "@/components/landing/SecuritySection";
import TestimonialSection from "@/components/landing/TestimonialSection";
import FaqSection from "@/components/landing/FaqSection";
import LandingFooter from "@/components/landing/LandingFooter";

/**
 * The public entry page (/login): brand hero, how it works, a live limit check,
 * product features, security, a borrower story, FAQ and the closing call to action.
 */
export function WelcomePage() {
  return (
    <div className="min-h-screen bg-[#F4F8FD] font-body text-[#0B1B33]">
      <LandingNav />
      <main>
        <LandingHero />
        <StatsStrip />
        <HowItWorks />
        <LimitEstimator />
        <FeatureGrid />
        <SecuritySection />
        <TestimonialSection />
        <FaqSection />
      </main>
      <LandingFooter />
    </div>
  );
}