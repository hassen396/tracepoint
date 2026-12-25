"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "@/content/navigation";

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="site-nav">
      {navigation.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          data-section-active={pathname.startsWith(href + "/") || undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
