"use client";

import { useEffect, useRef, useState } from "react";

type HeaderProps = {
  dashboardUrl?: string;
};

const navItems = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#services", label: "Services" },
  // { href: "/before-after", label: "Before & After" },
];

const LOGO_SRC = "/logo.png?v=20260415-3";

export default function Header({ dashboardUrl }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900) setOpen(false);
    };
    const onHashChange = () => setOpen(false);

    window.addEventListener("resize", onResize);
    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (!rootRef.current?.contains(target)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <header className="header-shell" ref={rootRef}>
      <div className="header-row">
        <div className="brand">
          <a href="/" className="brand-link">
            <img src={LOGO_SRC} alt="Save On Labour" className="brand-logo" />
            <span className="brand-name">Save On Labour</span>
          </a>
        </div>

        {navItems.map((item) => (
          <a key={item.href} href={item.href} className="header-nav-item">
            {item.label}
          </a>
        ))}
        {dashboardUrl ? <a className="header-nav-item nav-cta" href={dashboardUrl}>Admin Login</a> : null}
        <a className="header-nav-item btn btn-primary topbar-cta" href="#quote">Request a Quote</a>

        <button
          type="button"
          className={`menu-toggle ${open ? "is-open" : ""}`}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <nav
        id="mobile-menu"
        className={`mobile-menu ${open ? "is-open" : ""}`}
        aria-label="Mobile"
        aria-hidden={!open}
      >
        {navItems.map((item) => (
          <a key={item.href} href={item.href} onClick={closeMenu}>
            {item.label}
          </a>
        ))}
        {dashboardUrl ? (
          <a className="nav-cta mobile-cta" href={dashboardUrl} onClick={closeMenu}>
            Admin Login
          </a>
        ) : null}
      </nav>
    </header>
  );
}
