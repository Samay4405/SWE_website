import { Hero } from "@/components/sections/Hero";
import { Newsletter } from "@/components/sections/Newsletter";
import { About } from "@/components/sections/About";
import { EventsCarousel } from "@/components/sections/EventsCarousel";
import { ContactSection } from "@/components/sections/ContactSection";

export default function Home() {
  return (
    <>
      {/* 1. Purple-gradient hero constellation section */}
      <Hero />

      {/* 2. Newsletter: latest events */}
      <Newsletter />

      {/* 3. About SWE section */}
      <About />

      {/* 4. Events carousel section */}
      <EventsCarousel />

      {/* 5. Contact section */}
      <ContactSection />
    </>
  );
}
