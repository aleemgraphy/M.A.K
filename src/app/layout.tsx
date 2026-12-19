import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { getAppUrl, isClerkConfigured, isDemoMode } from "@/lib/config";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const appUrl = getAppUrl();

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  applicationName: "M.A.K Beauty Care",
  title: {
    default: "M.A.K Beauty Care — Body care, skin care & fragrance",
    template: "%s | M.A.K Beauty Care",
  },
  description:
    "Thoughtful body care, skin care and fragrance for your everyday rituals. Delivered across Uganda with Mobile Money order confirmation.",
  keywords: [
    "M.A.K Beauty Care",
    "Uganda beauty",
    "body care Uganda",
    "skin care Uganda",
    "fragrance Uganda",
  ],
  openGraph: {
    type: "website",
    locale: "en_UG",
    siteName: "M.A.K Beauty Care",
    title: "M.A.K Beauty Care — Beauty that feels like you",
    description:
      "Body care, skin care and fragrance for the small rituals that make you feel most yourself.",
    url: appUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "M.A.K Beauty Care",
    description:
      "Body care, skin care and fragrance for the small rituals that make you feel most yourself.",
  },
  robots: { index: true, follow: true },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbf8f4",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const clerkEnabled = !isDemoMode() && isClerkConfigured();

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${manrope.variable}`}
    >
      <body className="min-h-dvh bg-cream font-sans text-ink antialiased">
        {clerkEnabled ? <ClerkProvider>{children}</ClerkProvider> : children}
      </body>
    </html>
  );
}
