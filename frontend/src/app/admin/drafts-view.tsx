import Link from "next/link";
import { formatPostDate, getDraftPosts } from "@/content/journal";
import { ownerRequest } from "./dashboard";

export async function DraftsView() {
  const session = await ownerRequest("/session");
  if (session?.status !== 204) {
    return <p className="owner-notice" role="alert">Drafts are unavailable. Check the local API and refresh.</p>;
  }

  const drafts = await getDraftPosts();

  return (
    <section aria-label="Journal drafts">
      <p className="owner-notice">Add a Markdown file with <code>draft: true</code> in <code>src/content/journal/</code> to preview it here.</p>
      {drafts.length === 0 && <p className="owner-notice">No Journal drafts yet.</p>}
      <ul className="owner-list" role="list">
        {drafts.map(({ slug, title, summary, date }) => (
          <li className="owner-card" key={slug}>
            <div className="owner-card-header">
              <h2><Link className="text-link" prefetch={false} href={`/admin/drafts/${slug}`}>{title}</Link></h2>
              <time dateTime={date}>{formatPostDate(date)}</time>
            </div>
            <p>{summary}</p>
            <p className="owner-draft-path"><code>{slug}.md</code></p>
          </li>
        ))}
      </ul>
    </section>
  );
}
