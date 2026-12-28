"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { navigation } from "@/content/navigation";

export function SiteNav() {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const links = navigation.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      data-section-active={pathname.startsWith(href + "/") || undefined}
      onNavigate={() => {
        if (menu.current) menu.current.open = false;
      }}
    >
      {label}
    </Link>
  ));

  return (
    <div className="nav-shell">
      <nav aria-label="Main navigation" className="site-nav site-nav-desktop">
        {links}
      </nav>
      <details
        className="mobile-menu"
        ref={menu}
        suppressHydrationWarning
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !menu.current?.open) return;
          menu.current.open = false;
          summary.current?.focus();
        }}
      >
        <summary className="menu-toggle" ref={summary}>
          <span className="menu-icon" aria-hidden="true" />
          <span className="menu-open-label">Menu</span>
          <span className="menu-close-label">Close</span>
        </summary>
        <nav aria-label="Main navigation" className="site-nav">
          {links}
        </nav>
      </details>
    </div>
  );
}
