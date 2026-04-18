import { FeaturesGrid } from "@/components/FeaturesGrid";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";

export function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <FeaturesGrid />
    </>
  );
}
