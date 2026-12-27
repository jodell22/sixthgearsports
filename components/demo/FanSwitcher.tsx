"use client";

import Link from "next/link";
import { useAdmin } from "@/components/admin/AdminProvider";

export function FanSwitcher() {
  const { state } = useAdmin();
  return (
    <div className="fan-switch">
      <span>Fan View · {state.branding.schoolName}</span>
      <Link href="/demo/admin">Open AD Admin →</Link>
    </div>
  );
}
