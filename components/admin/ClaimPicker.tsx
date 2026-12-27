"use client";

import { useState } from "react";
import { GROUPS, roleGroup, type GroupId } from "@/lib/admin-demo";
import { useAdmin } from "./AdminProvider";

/**
 * Claim a business for a selling group. Group roles claim for themselves in one click.
 * School and Sixth Gear views pick which group the claim is for.
 */
export function ClaimPicker({ businessId, label }: { businessId: string; label: string }) {
  const { state, dispatch, announce } = useAdmin();
  const [open, setOpen] = useState(false);
  const own = roleGroup(state.role);

  function claim(group: GroupId) {
    dispatch({ type: "claim", id: businessId, group });
    announce(`${GROUPS[group].short} claimed this business.`);
    setOpen(false);
  }

  if (own) {
    return (
      <button type="button" className="a-btn sm" onClick={() => claim(own)}>
        {label}
      </button>
    );
  }
  if (!open) {
    return (
      <button type="button" className="a-btn sm" aria-expanded="false" onClick={() => setOpen(true)}>
        {label}
      </button>
    );
  }
  return (
    <span className="a-acts" role="group" aria-label="Choose the group">
      {(Object.keys(GROUPS) as GroupId[]).map((g) => (
        <button key={g} type="button" className="a-btn sm pri" onClick={() => claim(g)}>
          {GROUPS[g].short}
        </button>
      ))}
      <button type="button" className="a-btn sm" onClick={() => setOpen(false)} aria-label="Cancel">
        ✕
      </button>
    </span>
  );
}
