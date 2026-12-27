"use client";

import type { KeyboardEvent, MouseEvent } from "react";
import { Logo } from "./Logo";

const NAV = [
  { href: "/demo", label: "Live Demo" },
  { href: "/demo/admin", label: "Admin Demo" },
  { href: "/#program", label: "Program" },
  { href: "/#how", label: "How It Works" },
  { href: "/#sponsors", label: "Sponsors" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#about", label: "About" },
];

const MAIL = "mailto:hello@sixthgearsports.com";

function NavList({ className }: { className?: string }) {
  return (
    <ul className={className}>
      {NAV.map((item) => (
        <li key={item.href}>
          <a href={item.href}>{item.label}</a>
        </li>
      ))}
    </ul>
  );
}

function closeMobileNav(event: MouseEvent<HTMLDetailsElement>) {
  const target = event.target;
  if (target instanceof Element && target.closest("a")) {
    event.currentTarget.removeAttribute("open");
  }
}

function onMobileNavKeyDown(event: KeyboardEvent<HTMLDetailsElement>) {
  if (event.key === "Escape") {
    event.currentTarget.removeAttribute("open");
  }
}

export function Header() {
  return (
    <header className="site-header" id="top">
      <div className="wrap header-bar">
        <a className="brand" href="/">
          <Logo className="brand-mark" />
          <span className="wordmark">
            <span>Sixth Gear</span>
            <span>Sports</span>
          </span>
        </a>
        <div className="header-tools">
          <nav className="nav-desktop" aria-label="Primary">
            <NavList />
          </nav>
          <details className="nav-mobile" onClick={closeMobileNav} onKeyDown={onMobileNavKeyDown}>
            <summary>
              <span className="when-closed">Menu</span>
              <span className="when-open">Close</span>
            </summary>
            <nav aria-label="Primary">
              <NavList />
            </nav>
          </details>
          <a className="button button-mail" href={MAIL}>
            <span className="visually-hidden">Email hello@sixthgearsports.com</span>
            <span aria-hidden="true" className="btn-short">
              Email us
            </span>
            <span aria-hidden="true" className="btn-full">
              hello@sixthgearsports.com
            </span>
          </a>
        </div>
      </div>
    </header>
  );
}
