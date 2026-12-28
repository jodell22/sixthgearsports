"use client";

import { useEffect } from "react";

export default function TiersRedirectPage() {
  useEffect(() => {
    window.location.replace("/demo/admin/settings/tiers");
  }, []);
  return (
    <p className="a-redirect">
      Sponsor tiers moved.{" "}
      <a className="a-text-link" href="/demo/admin/settings/tiers">
        Open Sponsor tiers
      </a>
    </p>
  );
}
