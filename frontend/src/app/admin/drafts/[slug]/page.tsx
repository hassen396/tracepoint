import Link from "next/link";
import { notFound } from "next/navigation";
import { JournalArticle } from "@/components/journal-article";
import { getDraftPosts } from "@/content/journal";
import { dashboardUrl, ownerRequest } from "../../dashboard";

type Props = { params: Promise<{ slug: string }> };

export default async function DraftPreviewPage({ params }: Props) {
  const session = await ownerRequest("/session");
  const draftsUrl = dashboardUrl("drafts");
  if (session?.status !== 204) {
    return (
      <>
        <Link className="text-link back-link" href={draftsUrl}>← Drafts</Link>
        <p className="owner-notice" role="alert">The preview is unavailable. Check the local API and refresh.</p>
      </>
    );
  }

  const { slug } = await params;
  const drafts = await getDraftPosts();
  const draft = drafts.find((post) => post.slug === slug);
  if (!draft) notFound();

  return (
    <>
      <p className="owner-preview-notice"><strong>Draft preview</strong> <code>{draft.slug}.md</code></p>
      <JournalArticle post={draft} back={{ href: draftsUrl, label: "Drafts" }}>
        {!draft.body.trim() && <p className="owner-notice">This draft has no body yet.</p>}
      </JournalArticle>
    </>
  );
}
