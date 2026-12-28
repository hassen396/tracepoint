import Link from "next/link";
import type { ReactNode } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { PageIntro } from "@/components/page-intro";
import { formatPostDate, type JournalPost } from "@/content/journal";

type Props = {
  post: JournalPost;
  back: { href: string; label: string };
  children?: ReactNode;
};

export function JournalArticle({ post, back, children }: Props) {
  return (
    <article className="journal-post">
      <Link href={back.href} className="text-link back-link">← {back.label}</Link>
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
      {children}
    </article>
  );
}
