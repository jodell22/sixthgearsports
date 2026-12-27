"use client";

import { useEffect } from "react";

export default function SettingsIndexPage() {
  useEffect(() => {
    window.location.replace("/demo/admin/settings/branding");
  }, []);
  return (
    <p>
      <a href="/demo/admin/settings/branding">School branding</a>
    </p>
  );
}
