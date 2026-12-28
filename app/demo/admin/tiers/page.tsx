"use client";

import { useEffect } from "react";

export default function TiersRedirectPage() {
  useEffect(() => {
    window.location.replace("/demo/admin/settings/tiers");
  }, []);
  return (
    <p>
      Sponsor tiers moved. <a href="/demo/admin/settings/tiers">Open Sponsor tiers</a>
    </p>
  );
}
