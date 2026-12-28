import "server-only";

import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { parse } from "yaml";

export type JournalPost = {
  slug: string;
  title: string;
  summary: string;
  date: string;
  draft: boolean;
  body: string;
};

const journalDirectory = path.join(process.cwd(), "src", "content", "journal");
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const frontMatterPattern = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

function isCalendarDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

function readPost(slug: string, content: string): JournalPost {
  const source = content.replace(/^\uFEFF/, "");
  const frontMatter = frontMatterPattern.exec(source);
  if (!frontMatter) throw new Error("Expected YAML front matter between --- delimiters.");

  const data: unknown = parse(frontMatter[1], { maxAliasCount: 0 });
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Expected a YAML mapping with title, summary, and date.");
  }

  const { title, summary, date, draft = false } = data as Record<string, unknown>;
  if (typeof title !== "string" || !title.trim()) throw new Error("Provide a title.");
  if (typeof summary !== "string" || !summary.trim()) throw new Error("Provide a summary.");
  if (!isCalendarDate(date)) throw new Error("Provide a valid date in YYYY-MM-DD format.");
  if (typeof draft !== "boolean") throw new Error("Set draft to true or false.");

  const body = source.slice(frontMatter[0].length);
  if (!draft && !body.trim()) throw new Error("Provide a Markdown body before publishing.");
  return { slug, title: title.trim(), summary: summary.trim(), date, draft, body };
}

const getJournalPosts = cache(async () => {
  const entries = await readdir(journalDirectory, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const files = entries.filter((entry) => entry.isFile() && entry.name.endsWith(".md"));
  const posts = await Promise.all(files.map(async ({ name }) => {
    const slug = name.slice(0, -3);
    try {
      if (!slugPattern.test(slug)) throw new Error("Use lowercase words separated by hyphens for the filename.");
      return readPost(slug, await readFile(path.join(journalDirectory, name), "utf8"));
    } catch (cause) {
      throw new Error(`Invalid journal post ${name}: ${cause instanceof Error ? cause.message : String(cause)}`, { cause });
    }
  }));

  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
});

export const getPublishedPosts = cache(async () => (
  (await getJournalPosts()).filter(({ draft }) => !draft)
));

export const getDraftPosts = cache(async () => (
  (await getJournalPosts()).filter(({ draft }) => draft)
));

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });

export function formatPostDate(date: string) {
  return dateFormatter.format(new Date(date));
}
