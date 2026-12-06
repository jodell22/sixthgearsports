import { Logo } from "./Logo";

const NAV = [
  { href: "/demo", label: "Demo" },
  { href: "/#how", label: "How it works" },
  { href: "/#program", label: "The program" },
  { href: "/#revenue", label: "Revenue" },
  { href: "/#benefits", label: "Benefits" },
  { href: "/#faq", label: "FAQ" },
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
          <details className="nav-mobile">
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
