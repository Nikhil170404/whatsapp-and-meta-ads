import { Fraunces, Nunito, Oswald, Playfair_Display, Space_Grotesk } from "next/font/google";

const serif = Fraunces({ subsets: ["latin"], variable: "--font-shop-serif", preload: false });
const rounded = Nunito({ subsets: ["latin"], variable: "--font-shop-rounded", preload: false });
const classic = Playfair_Display({ subsets: ["latin"], variable: "--font-shop-classic", preload: false });
const modern = Space_Grotesk({ subsets: ["latin"], variable: "--font-shop-modern", preload: false });
const condensed = Oswald({ subsets: ["latin"], variable: "--font-shop-condensed", preload: false });

/** Class names that make the shop typefaces available; the shop's choice picks one in CSS. */
export const shopFontClasses = [serif, rounded, classic, modern, condensed].map((f) => f.variable).join(" ");
