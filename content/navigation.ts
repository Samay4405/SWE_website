import type { NavLink } from "./types";

export const navLinks: NavLink[] = [
  {
    label: "Home",
    href: "/",
    isSection: false,
    sections: [
      { label: "Newsletter", id: "newsletter" },
      { label: "About Us", id: "about" },
      { label: "Events", id: "events" },
      { label: "Contact Us", id: "contact" },
    ],
  },
  {
    label: "About",
    href: "/about",
    isSection: false,
    sections: [
      { label: "Mission", id: "mission" },
      { label: "SWE Member Benefits", id: "member-benefits" },
      { label: "What We Do", id: "what-we-do" },
    ],
  },
  { label: "Events", href: "/events", isSection: false },
  {
    label: "Team",
    href: "/team",
    isSection: false,
    sections: [
      { label: "The Core", id: "core" },
      { label: "The Heads", id: "heads" },
    ],
  },
  { label: "Impact", href: "/impact", isSection: false },
  { label: "Gallery", href: "/gallery", isSection: false },
  { label: "Contact", href: "/contact", isSection: false },
];

export const socialLinks = [
  {
    label: "Instagram",
    href: "https://instagram.com/__PLACEHOLDER__",
    icon: "Instagram",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/company/__PLACEHOLDER__",
    icon: "Linkedin",
  },
  {
    label: "Twitter",
    href: "https://twitter.com/__PLACEHOLDER__",
    icon: "Twitter",
  },
];
