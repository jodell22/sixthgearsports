import localFont from "next/font/local";
import { AdminProvider } from "@/components/admin/AdminProvider";
import { DemoTheme } from "@/components/demo/DemoTheme";

const sidelineDisplay = localFont({
  src: [
    { path: "../fonts/barlow-condensed-latin-700.woff2", weight: "700", style: "normal" },
    { path: "../fonts/barlow-condensed-latin-800.woff2", weight: "800", style: "normal" },
    { path: "../fonts/barlow-condensed-latin-700-italic.woff2", weight: "700", style: "italic" },
    { path: "../fonts/barlow-condensed-latin-800-italic.woff2", weight: "800", style: "italic" },
  ],
  variable: "--font-sideline-display",
  display: "swap",
  fallback: ["Arial Narrow", "sans-serif"],
});

const sidelineSans = localFont({
  src: [
    { path: "../fonts/barlow-latin-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/barlow-latin-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/barlow-latin-600.woff2", weight: "600", style: "normal" },
    { path: "../fonts/barlow-latin-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sideline-sans",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

export default function DemoRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${sidelineDisplay.variable} ${sidelineSans.variable} demo-root`}>
      <DemoTheme />
      <AdminProvider>{children}</AdminProvider>
    </div>
  );
}
