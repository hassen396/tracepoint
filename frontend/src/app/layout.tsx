import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteNav } from "@/components/site-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { brand, githubUrl, profile } from "@/content/profile";
import "./globals.css";

const description = "The engineering portfolio of smilex, covering backend systems, APIs, and technical writing.";

export const metadata: Metadata = {
  title: { default: `${brand.name} · ${profile.name}`, template: `%s · ${brand.name}` },
  description,
  openGraph: { title: `${brand.name} · ${profile.name}`, description, type: "website", siteName: brand.name },
};

const initializeTheme = `try {
  const theme = localStorage.getItem("tracepoint-theme");
  if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme;
} catch {}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initializeTheme }} /></head>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <header className="site-header">
          <div className="wrap header-inner">
            <Link href="/" className="wordmark">
              <Image src="/icon.svg" alt="" width={34} height={34} unoptimized />
              {brand.name}
            </Link>
            <SiteNav />
            <ThemeToggle />
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="wrap site-main">{children}</main>
        <footer className="site-footer">
          <div className="wrap footer-inner">
            <span><strong>{brand.name}</strong><span className="footer-motto">{brand.motto}</span></span>
            <a href={githubUrl}>GitHub <span aria-hidden="true">↗</span></a>
          </div>
        </footer>
      </body>
    </html>
  );
}
