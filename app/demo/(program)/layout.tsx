import type { Metadata } from "next";
import { FanSwitcher } from "@/components/demo/FanSwitcher";
import "./demo.css";
import "../sideline.css";
import "../sideline-dark.css";

export const metadata: Metadata = {
  title: "Sample game program — Riverside High vs Lincoln Valley",
  description:
    "A fictional digital game program for Riverside High Hawks versus Lincoln Valley Lions. Demo only, not a real school.",
  alternates: { canonical: "/demo" },
  robots: { index: true, follow: true },
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="demo-stage">
      <div className="demo-column">
        <p className="demo-banner">Sample program — demo only.</p>
        <FanSwitcher />
        {children}
      </div>
    </div>
  );
}
