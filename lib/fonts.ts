import { Cormorant_Garamond, IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-accent",
  display: "swap",
  style: ["italic"],
  weight: "400",
});

/** Editorial display serif for the hero heading */
export const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-editorial",
  display: "swap",
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
});

/** Annotation face for refined technical metadata & coordinates */
export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-annot",
  display: "swap",
  weight: ["400", "500"],
});
