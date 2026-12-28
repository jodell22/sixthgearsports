import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import "./admin.css";
import "../sideline.css";
import "../sideline-dark.css";

export const metadata: Metadata = {
  title: "Sample admin — Sixth Gear Sports demo",
  description: "A fictional admin side for the Sixth Gear Sports demo. Sample data only, kept in your browser.",
  alternates: { canonical: "/demo/admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
