import { Suspense } from "react";
import { AboutAndSpecs } from "@/components/landing/AboutAndSpecs";
import { AwardsAndKit } from "@/components/landing/AwardsAndKit";
import { ConfirmedSponsors } from "@/components/landing/ConfirmedSponsors";
import { HeroSection } from "@/components/landing/HeroSection";
import { Navbar } from "@/components/landing/Navbar";
import { RouteSection } from "@/components/landing/RouteSection";
import { SponsorshipAndFooter } from "@/components/landing/SponsorshipAndFooter";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <Navbar />
      <main>
        <HeroSection />
        <AboutAndSpecs />
        <RouteSection />
        <AwardsAndKit />
        <SponsorshipAndFooter
          sponsorsSlot={
            <Suspense fallback={null}>
              <ConfirmedSponsors />
            </Suspense>
          }
        />
      </main>
    </div>
  );
}
