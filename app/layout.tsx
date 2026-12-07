import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Barlow_Condensed, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const sans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-sans",
  display: "swap",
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
  themeColor: "#1B3653",
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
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
