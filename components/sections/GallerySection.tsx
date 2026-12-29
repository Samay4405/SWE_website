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
              className="text-[2rem] sm:text-4xl md:text-5xl text-left font-semibold tracking-tight text-ink lg:whitespace-nowrap"
              style={{ fontFamily: "var(--font-display), system-ui, sans-serif" }}
            >
              Moments in{" "}
              <span className="font-accent text-accent-ink">
                Motion
              </span>
            </h1>
            <p className="mt-2 sm:mt-3 text-left text-[1.05rem] text-ink-soft font-light leading-relaxed">
              A collection of moments, memories and milestones that bring our
              SWE journey to life.
            </p>
          </ScrollReveal>
        </div>

        {/* ── React Bits Masonry Grid with Soft Scroll Reveal ── */}
        {/* On phones the grid is so tall that the reveal threshold can never be met, so the
            wrapper is always shown there; each photo still has its own scroll reveal */}
        <ScrollReveal
          delay={0.15}
          className="w-full relative min-h-[400px] max-md:!opacity-100 max-md:!transform-none max-md:!filter-none pointer-coarse:max-lg:!opacity-100 pointer-coarse:max-lg:!transform-none pointer-coarse:max-lg:!filter-none"
        >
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
