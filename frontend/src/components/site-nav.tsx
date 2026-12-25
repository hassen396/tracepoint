"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { navigation } from "@/content/navigation";

export function SiteNav() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const open = openPath === pathname;

  return (
    <div
      className="nav-shell"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpenPath(null);
        toggle.current?.focus();
      }}
    >
      <button
        type="button"
        ref={toggle}
        aria-expanded={open}
        aria-controls="main-navigation"
        className="menu-toggle"
        onClick={() => setOpenPath(open ? null : pathname)}
      >
        <span className="menu-icon" aria-hidden="true" />
        {open ? "Close" : "Menu"}
      </button>
      <nav
        id="main-navigation"
        aria-label="Main navigation"
        className="site-nav"
        data-open={open || undefined}
      >
        {navigation.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            data-section-active={pathname.startsWith(href + "/") || undefined}
            onNavigate={() => setOpenPath(null)}
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
