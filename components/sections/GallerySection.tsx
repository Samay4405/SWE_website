"use client";

import { ScrollReveal } from "@/components/shared/ScrollReveal";
import Masonry from "@/components/Masonry";
import {
  galleryMasonryItems,
  type GalleryMasonryItem,
} from "@/content/gallery";

export type { GalleryMasonryItem };
export { galleryMasonryItems };

export function GallerySection() {
  return (
    <section id="gallery" className="pt-8 sm:pt-12 pb-16 sm:pb-20 bg-transparent border-b border-border/60">
      <div className="section-container">
        {/* Section Header */}
        <div className="mb-6 sm:mb-8">
          <ScrollReveal className="max-w-2xl text-left">
            <h1
              className="text-3xl sm:text-4xl md:text-5xl text-left font-semibold tracking-tight text-[#1e1033] lg:whitespace-nowrap"
              style={{ fontFamily: "var(--font-display), system-ui, sans-serif" }}
            >
              Moments in{" "}
              <span className="font-accent text-[#6d28d9]">
                Motion
              </span>
            </h1>
            <p className="mt-2 sm:mt-3 text-left text-[1.05rem] text-[#6b6385] font-light leading-relaxed">
              A collection of moments, memories and milestones that bring our
              SWE journey to life.
            </p>
          </ScrollReveal>
        </div>

        {/* ── React Bits Masonry Grid with Soft Scroll Reveal ── */}
        <ScrollReveal delay={0.15} className="w-full relative min-h-[400px]">
          <Masonry
            items={galleryMasonryItems}
            columnWidth={260}
            gap={14}
            radius={12}
            animateFrom="bottom"
            hoverEffect="zoom"
            captions="hover"
            lightbox
            draggable={false}
            columns="auto"
            stagger={0.03}
            duration={0.45}
            bounce={0.05}
            blurToFocus={false}
            focusOnHover={false}
            parallax={0}
            revealOnScroll
          />
        </ScrollReveal>
      </div>
    </section>
  );
}

export default GallerySection;
