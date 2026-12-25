import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { formatPostDate, getPublishedPosts } from "@/content/journal";
import { staticPageMetadata } from "@/lib/metadata";

export const metadata = staticPageMetadata("/journal");

export default async function JournalPage() {
  const posts = await getPublishedPosts();

  return (
    <>
      <PageIntro title="Journal">Engineering ideas, notes, and lessons from projects in progress.</PageIntro>
      {posts.length ? (
        <ol className="journal-list" aria-label="Journal posts" role="list">
          {posts.map((post) => (
            <li key={post.slug}>
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              <div>
                <h2><Link href={`/journal/${post.slug}`}>{post.title} <span aria-hidden="true">↗</span></Link></h2>
                <p>{post.summary}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="journal-empty">The first entry is coming soon.</p>
      )}
    </>
  );
}
