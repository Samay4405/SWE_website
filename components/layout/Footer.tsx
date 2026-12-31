"use client";

import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { navLinks, socialLinks } from "@/content/navigation";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const footerSections = [
  {
    title: "Pages",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Events", href: "/events" },
      { label: "Team", href: "/team" },
      { label: "Impact", href: "/impact" },
      { label: "Gallery", href: "/gallery" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Organization",
    links: [
      { label: "About SWE", href: "https://swe.org", external: true },
      { label: "SWE India", href: "https://india.swe.org", external: true },
      { label: "MIT-WPU", href: "https://mitwpu.edu.in", external: true },
    ],
  },
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Instagram: InstagramIcon,
  Linkedin: LinkedinIcon,
};

export function Footer() {
  const currentYear = 2026;

  return (
    <footer
      className="relative z-[1] border-t border-line/60"
      style={{
        background:
          "linear-gradient(to bottom, transparent, color-mix(in srgb, var(--surface-2) 70%, transparent))",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
      }}
    >
      <div className="section-container py-10 md:py-16">
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] md:grid-cols-4 gap-x-6 gap-y-8 md:gap-8">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Link
              href="/"
              className="inline-block font-bold text-lg tracking-tight mb-4 max-md:-mt-2 max-md:mb-2 max-md:py-2"
              style={{
                fontFamily: "var(--font-display), system-ui, sans-serif",
              }}
            >
              <span className="text-primary dark:text-accent-ink">SWE</span>{" "}
              <span className="text-foreground/70 font-normal text-sm">
                MIT-WPU
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-[260px]">
              Society of Women Engineers
              <br />
              MIT-WPU Student Chapter
              <br />
              Pune, Maharashtra, India
            </p>

            {/* Social links */}
            <div className="flex items-center gap-3 mt-5">
              {socialLinks.map((social) => {
                const Icon = iconMap[social.icon];
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex items-center justify-center w-11 h-11 md:w-9 md:h-9 rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-colors duration-200"
                  >
                    {Icon && <Icon className="size-4" />}
                  </a>
                );
              })}
            </div>
          </div>

          {/* Sitemap columns */}
          {footerSections.map((section) => (
            /* Phones: Pages fills the left column, Organization and Location share the right */
            <div
              key={section.title}
              className={section.title === "Pages" ? "max-md:row-span-2" : undefined}
            >
              <h4 className="text-sm font-semibold mb-1 md:mb-4 text-foreground">
                {section.title}
              </h4>
              <ul className="md:space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    {"external" in link && link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="max-md:flex max-md:min-h-11 max-md:items-center text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="max-md:flex max-md:min-h-11 max-md:items-center text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact info column */}
          <div>
            <h4 className="text-sm font-semibold mb-4 text-foreground">
              Location
            </h4>
            <address className="not-italic text-sm text-muted-foreground leading-relaxed">
              MIT World Peace University
              <br />
              Survey No. 124, Paud Road,
              <br />
              Kothrud, Pune — 411038
              <br />
              Maharashtra, India
            </address>
            <p className="text-sm text-muted-foreground mt-4 max-md:mt-1">
              <a
                href="mailto:teamswemitwpu@gmail.com"
                className="max-md:inline-flex max-md:min-h-11 max-md:items-center hover:text-foreground transition-colors duration-200"
              >
                <span>teamswemitwpu<wbr />@gmail.com</span>
              </a>
            </p>
          </div>
        </div>

        <Separator className="my-6 md:my-8" />

        {/* Copyright */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4">
          <p className="text-xs text-muted-foreground">
            © {currentYear} SWE MIT-WPU Student Chapter. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Engineering the Future, Together.
          </p>
        </div>
      </div>
    </footer>
  );
}
