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

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <a className="brand brand-on-dark" href="/">
            <Logo className="brand-mark" />
            <span className="wordmark">
              <span>Sixth Gear</span>
              <span>Sports</span>
            </span>
          </a>
          <p className="footer-tag">
            A digital home for your school’s game day.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="footer-links">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
            <li>
              <a href="mailto:hello@sixthgearsports.com">
                hello@sixthgearsports.com
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="wrap footer-base">
        <p>© {new Date().getFullYear()} Sixth Gear Sports</p>
        <p>sixthgearsports.com</p>
      </div>
    </footer>
  );
}
