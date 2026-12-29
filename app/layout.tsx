import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import localFont from "next/font/local";
import "./globals.css";
import "./sideline-marketing.css";

const display = localFont({
  src: [
    { path: "./fonts/barlow-condensed-latin-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/barlow-condensed-latin-800.woff2", weight: "800", style: "normal" },
    { path: "./fonts/barlow-condensed-latin-700-italic.woff2", weight: "700", style: "italic" },
    { path: "./fonts/barlow-condensed-latin-800-italic.woff2", weight: "800", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
  fallback: ["Arial Narrow", "sans-serif"],
});

const sans = localFont({
  src: [
    { path: "./fonts/barlow-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/barlow-latin-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/barlow-latin-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/barlow-latin-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

const TITLE = "Sixth Gear Sports — A digital home for your school’s game day";
const DESCRIPTION =
  "Sixth Gear Sports is being built to bring team rosters, schedules, school traditions and local sponsors together in one mobile-friendly game-day program for Idaho schools. Now inviting founding schools.";

export const metadata: Metadata = {
  metadataBase: new URL("https://sixthgearsports.com"),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "Sixth Gear Sports",
  authors: [{ name: "Sixth Gear Sports", url: "https://sixthgearsports.com" }],
  creator: "Sixth Gear Sports",
  publisher: "Sixth Gear Sports",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "https://sixthgearsports.com",
    siteName: "Sixth Gear Sports",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Sixth Gear Sports. The game-day program, on every fan’s phone.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1B3653" },
    { media: "(prefers-color-scheme: dark)", color: "#121820" },
  ],
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Sixth Gear Sports",
  url: "https://sixthgearsports.com",
  logo: "https://sixthgearsports.com/icon-512.png",
  email: "hello@sixthgearsports.com",
  description: DESCRIPTION,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Analytics />
      </body>
    </html>
  );
}
