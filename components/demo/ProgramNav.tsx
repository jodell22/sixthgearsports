"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { href: "#tonight", id: "tonight", label: "Tonight" },
  { href: "#roster", id: "roster", label: "Roster" },
  { href: "#schedule", id: "schedule", label: "Schedule" },
  { href: "#info", id: "info", label: "Info" },
  { href: "#sponsors", id: "sponsors", label: "Sponsors" },
];

export function ProgramNav() {
  const [active, setActive] = useState("tonight");

  useEffect(() => {
    const nodes = LINKS.map((link) => document.getElementById(link.id)).filter(
      (node): node is HTMLElement => node !== null,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0.15, 0.4, 0.7] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="program-tabbar" aria-label="Program">
      {LINKS.map((link) => (
        <a key={link.id} href={link.href} aria-current={active === link.id ? "true" : undefined}>
          {link.label}
        </a>
      ))}
    </nav>
  );
}
