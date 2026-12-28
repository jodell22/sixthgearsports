"use client";

import { useEffect } from "react";

export default function RemovalsRedirectPage() {
  useEffect(() => {
    window.location.replace("/demo/admin/rosters?tab=removals");
  }, []);
  return (
    <p className="a-redirect">
      Removal requests moved to the roster builder.{" "}
      <a className="a-text-link" href="/demo/admin/rosters?tab=removals">
        Open removal requests
      </a>
    </p>
  );
}
