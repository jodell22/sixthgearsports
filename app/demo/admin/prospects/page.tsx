"use client";

import { useAdmin } from "@/components/admin/AdminProvider";
import { ProspectsScreen } from "@/components/admin/ProspectsScreen";

export default function AdminProspectsPage() {
  const { resetSeq } = useAdmin();
  return <ProspectsScreen key={resetSeq} />;
}
