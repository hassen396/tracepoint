import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/content/journal";
import { projects } from "@/content/projects";
import { staticPages } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteUrl) return [];

  const posts = await getPublishedPosts();
  const paths = [
    ...Object.entries(staticPages)
      .filter(([, page]) => page.index !== false)
      .map(([path]) => path),
    ...projects.map(({ slug }) => `/projects/${slug}`),
    ...posts.map(({ slug }) => `/journal/${slug}`),
  ];

  return paths.map((path) => ({ url: new URL(path, siteUrl).href }));
}
