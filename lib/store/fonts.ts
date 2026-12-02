import { Fraunces, Nunito } from "next/font/google";

const serif = Fraunces({ subsets: ["latin"], variable: "--font-shop-serif", preload: false });
const rounded = Nunito({ subsets: ["latin"], variable: "--font-shop-rounded", preload: false });

/** Class names that make both shop typefaces available; the shop's choice picks one in CSS. */
export const shopFontClasses = `${serif.variable} ${rounded.variable}`;
