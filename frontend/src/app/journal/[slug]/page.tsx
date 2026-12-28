import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JournalArticle } from "@/components/journal-article";
import { getPublishedPosts } from "@/content/journal";
import { pageMetadata } from "@/lib/metadata";
import { contactApiConfig } from "@/lib/contact-api";
import { JournalComments } from "../journal-comments";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map(({ slug }) => ({ slug }));
}

async function findPost(params: Props["params"]) {
  const { slug } = await params;
  const posts = await getPublishedPosts();
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) notFound();
  return post;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await findPost(params);
  return pageMetadata(
    `/journal/${post.slug}`,
    { title: post.title, description: post.summary },
    new Date(post.date).toISOString(),
  );
}

export default async function PostPage({ params }: Props) {
  const post = await findPost(params);

  return (
    <JournalArticle post={post} back={{ href: "/journal", label: "Journal" }}>
      {contactApiConfig() && <JournalComments key={post.slug} slug={post.slug} />}
    </JournalArticle>
  );
}
