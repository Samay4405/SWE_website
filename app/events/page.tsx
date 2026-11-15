import type { Metadata } from "next";
import { EventsShowcase } from "@/components/events/EventsShowcase";

export const metadata: Metadata = {
  title: "Events | SWE MIT-WPU",
  description:
    "Explore photos and moments from SWE MIT-WPU hackathons, coding workshops, STEM outreach drives, and chapter leadership summits in Pune.",
};

export default function EventsPage() {
  return (
    <div className="min-h-screen">
      <EventsShowcase />
    </div>
  );
}
