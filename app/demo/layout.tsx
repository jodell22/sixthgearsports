import { AdminProvider } from "@/components/admin/AdminProvider";

export default function DemoRootLayout({ children }: { children: React.ReactNode }) {
  return <AdminProvider>{children}</AdminProvider>;
}
