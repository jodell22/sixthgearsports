"use client";

import { useEffect } from "react";

export default function TiersRedirectPage() {
  useEffect(() => {
    window.location.replace("/demo/admin/sponsors");
  }, []);
  return (
    <p>
      Sponsor tiers are set in the sponsor queue. <a href="/demo/admin/sponsors">Open sponsor queue</a>
    </p>
  );
}
