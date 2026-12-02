import type { Metadata, Viewport } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Navigation } from "@/components/ui/Navigation";
import { cn } from "@/lib/utils";
import Script from "next/script";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#25D366",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.replykaro.in"),
  applicationName: "ReplyKaro",
  title: {
    default: "Free Online Store Builder for Indian Businesses | ReplyKaro",
    template: "%s | ReplyKaro",
  },
  description:
    "Make your shop website in minutes: templates, cart, UPI and card payments, orders and WhatsApp replies. No commission on sales. Start free.",
  alternates: {
    languages: {
      "en-IN": "https://www.replykaro.in",
      "en": "https://www.replykaro.in",
      "x-default": "https://www.replykaro.in",
    },
    canonical: "https://www.replykaro.in",
  },
  icons: {
    icon: "/favicon.png",
    apple: "/logo.png",
    shortcut: "/favicon.png",
  },
  manifest: "/manifest.json",
  other: {
    "application-name": "ReplyKaro",
    "apple-mobile-web-app-title": "ReplyKaro",
  },
  keywords: [
    "replykaro", "online store builder india", "ecommerce website for small business", "sell on whatsapp", "whatsapp automation", "whatsapp business api", "whatsapp bot india",
    "whatsapp marketing tool",
    "whatsapp auto responder", "whatsapp keyword trigger", "whatsapp broadcast tool",
    "whatsapp automation for small business", "whatsapp automation UPI", "whatsapp tool razorpay",
    "wati alternative", "interakt alternative", "aisensy alternative",
    "respond.io alternative", "whatsapp chatbot india"
  ],
  authors: [{ name: "ReplyKaro" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.replykaro.in",
    siteName: "ReplyKaro",
    title: "ReplyKaro — Online Store and Order Management",
    description: "Your online store, orders, payments and customer messages in one place. Start free.",
    images: [{ url: "/opengraph-image" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ReplyKaro — Online Store and Order Management",
    description: "Your online store, orders, payments and customer messages in one place. Start free.",
    images: ["/opengraph-image"],
    site: "@HelloReplykaro",
    creator: "@HelloReplykaro",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn("font-sans", geist.variable)}>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>
          <Navigation />
          {children}
        </Providers>
      </body>
    </html>
  );
}
