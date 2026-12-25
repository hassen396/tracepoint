import type { Metadata } from "next";
import type { navigation } from "@/content/navigation";
import { brand, profile } from "@/content/profile";
import { siteUrl } from "@/lib/site-url";

type PageDetails = {
  title: string;
  description: string;
  index?: boolean;
};

type StaticPath = "/" | "/experience" | (typeof navigation)[number]["href"];

export const staticPages: Readonly<Record<StaticPath, PageDetails>> = {
  "/": {
    title: `${profile.name} | ${profile.role}`,
    description: `The engineering portfolio of ${profile.name}, with backend case studies and writing on APIs, payments, and distributed systems.`,
  },
  "/about": {
    title: `About ${profile.name}`,
    description: `Explore ${profile.name}’s interests in backend engineering, API integrations, payments, Linux, and distributed systems.`,
  },
  "/experience": {
    title: "Experience",
    description: `Professional experience for ${profile.name}.`,
    index: false,
  },
  "/projects": {
    title: "Backend projects",
    description: "Explore Tracepoint’s working contact pipeline and backend design studies on ledger consistency and webhook delivery.",
  },
  "/lab": {
    title: "Engineering Lab",
    description: "See planned backend demonstrations for digital wallets, payment orchestration, and event-driven processing.",
  },
  "/journal": {
    title: "Journal",
    description: "Engineering ideas, experiments, and lessons from the Tracepoint journal.",
  },
  "/contact": {
    title: "Contact",
    description: `Contact ${profile.name} about software engineering roles, technical collaborations, or contract work.`,
  },
};

export const socialCard = {
  path: "/social-card.png",
  width: 1200,
  height: 630,
  alt: `${brand.name} · ${profile.name}, ${profile.role.toLowerCase()}`,
};

export function pageMetadata(path: string, page: PageDetails, publishedTime?: string): Metadata {
  const title = `${page.title} · ${brand.name}`;
  const description = page.description;
  const url = siteUrl ? new URL(path, siteUrl) : undefined;
  const image = siteUrl ? { ...socialCard, url: new URL(socialCard.path, siteUrl) } : undefined;
  const index = Boolean(siteUrl) && page.index !== false;

  return {
    title,
    description,
    alternates: url ? { canonical: url } : undefined,
    robots: { index, follow: index },
    openGraph: {
      title,
      description,
      url,
      siteName: brand.name,
      images: image ? [image] : undefined,
      ...(publishedTime ? { type: "article", publishedTime } : { type: "website" }),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export function staticPageMetadata(path: StaticPath): Metadata {
  return pageMetadata(path, staticPages[path]);
}
