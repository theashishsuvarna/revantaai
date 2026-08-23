import type { Metadata } from "next";

import { Navbar } from "@/components/Navbar";
import { siteName, siteUrl } from "@/lib/seo";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  title: {
    default: "REVANTA AI | Global Brand Redevelopment",
    template: "%s | REVANTA AI"
  },
  description:
    "REVANTA AI platform for global brand redevelopment, localization, pricing strategy, and rollout planning.",
  keywords: [
    "REVANTA AI",
    "brand redevelopment",
    "market entry",
    "pricing strategy",
    "localization"
  ],
  category: "business",
  authors: [{ name: "Ashish Suvarna" }],
  creator: "Ashish Suvarna",
  publisher: "REVANTA AI",
  alternates: {
    canonical: siteUrl
  },
  openGraph: {
    title: "REVANTA AI | Global Brand Redevelopment",
    description:
      "Explore REVANTA AI for market entry planning, localization, pricing, and rollout systems.",
    url: siteUrl,
    siteName,
    locale: "en_IN",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "REVANTA AI | Global Brand Redevelopment",
    description: "REVANTA AI platform for strategy, localization, pricing, and execution planning."
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true
    }
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="min-h-screen bg-page">
          <Navbar />

          <main className="mx-auto w-full max-w-[1320px] px-4 pb-12 pt-5 sm:px-6 lg:px-10">{children}</main>
        </div>
      </body>
    </html>
  );
}
