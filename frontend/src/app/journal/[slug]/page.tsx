import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { PageIntro } from "@/components/page-intro";
import { formatPostDate, getPublishedPosts } from "@/content/journal";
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
    <article className="journal-post">
      <Link href="/journal" className="text-link back-link">← Journal</Link>
      <p className="article-label"><time dateTime={post.date}>{formatPostDate(post.date)}</time></p>
      <PageIntro title={post.title}>{post.summary}</PageIntro>
      <div className="article-content markdown">
        <Markdown
          remarkPlugins={[remarkGfm]}
          skipHtml
          components={{
            table: ({ children }) => <div className="table-scroll"><table>{children}</table></div>,
          }}
        >
          {post.body}
        </Markdown>
      </div>
      {contactApiConfig() && <JournalComments key={post.slug} slug={post.slug} />}
    </article>
  );
}
