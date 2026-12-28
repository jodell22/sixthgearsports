import type { Metadata } from "next";
import { SponsorPitch } from "@/components/demo/SponsorPitch";

export const metadata: Metadata = {
  title: "Advertise in the game program",
  description:
    "Local businesses can sponsor a high-school digital game program. Fans see Gold, Silver, and Bronze listings. The school sets the price for each tier.",
  alternates: { canonical: "/demo/sponsors" },
};

export default function SponsorPitchPage() {
  return <SponsorPitch />;
}
