import "server-only";

import { getPublishedPosts } from "@/content/journal";

export async function isPublishedJournalPost(slug: unknown): Promise<boolean> {
  if (typeof slug !== "string" || slug.length > 150 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return false;
  const posts = await getPublishedPosts();
  return posts.some((post) => post.slug === slug);
}
