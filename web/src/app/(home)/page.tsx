import Closing from "@/features/community/components/landing/Closing";
import Destinations from "@/features/community/components/landing/Destinations";
import Experience from "@/features/community/components/landing/Experience";
import Hero from "@/features/community/components/landing/Hero";
import Philosophy from "@/features/community/components/landing/Philosophy";
import Testimonials from "@/features/community/components/landing/Testimonials";
import { showSampleContent } from "@/lib/sample-content";

// Invented stats, quotes and people (Philosophy numbers, Testimonials) render only while showSampleContent is on.
// Layout follows the supplied editorial design. Content is hardcoded on purpose; the places to
// replace are marked `TODO(hardcode)` in features/community/components/landing/editorial-content.ts.
// PlannerDemo, FeaturesPinned, HowItWorks and PublicAgenda (live /public/trips) are no longer
// rendered here but still exist if you want to bring them back.
export default function HomePage() {
  return (
    <>
      <Hero />
      <Philosophy />
      <Destinations />
      <Experience />
      {showSampleContent && <Testimonials />}
      <Closing />
    </>
  );
}
