import Link from "next/link";
import { logout, moderateComment, updateMessage } from "./actions";
import { dashboardUrl, formatTimestamp, getPage, getView, isCommentView, ownerRequest, views, type Message, type Paged, type ReviewComment, type View } from "./dashboard";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function MessageCard({ message, view, page }: { message: Message; view: View; page: number }) {
  return (
    <article className="owner-card">
      <header className="owner-card-header">
        <div>
          <h2>{message.name}</h2>
          <a className="text-link" href={`mailto:${message.email}`}>{message.email}</a>
        </div>
        <div className="owner-card-meta">
          {!message.readAt && <span className="owner-badge">Unread</span>}
          <time dateTime={message.createdAt}>{formatTimestamp(message.createdAt)}</time>
        </div>
      </header>
      <p className="owner-message">{message.message}</p>
      <form action={updateMessage} className="owner-actions">
        <input type="hidden" name="id" value={message.id} />
        <input type="hidden" name="view" value={view} />
        <input type="hidden" name="page" value={page} />
        <button className="button button-secondary" name="operation" value={message.readAt ? "unread" : "read"}>
          {message.readAt ? "Mark unread" : "Mark read"}
        </button>
        <button className="button button-secondary" name="operation" value={message.archivedAt ? "restore" : "archive"}>
          {message.archivedAt ? "Restore to inbox" : "Archive"}
        </button>
      </form>
    </article>
  );
}

function CommentCard({ comment, view, page }: { comment: ReviewComment; view: View; page: number }) {
  return (
    <article className="owner-card">
      <header className="owner-card-header">
        <div>
          <h2>{comment.name}</h2>
          <Link className="text-link" href={`/journal/${encodeURIComponent(comment.postSlug)}`}>{comment.postSlug}</Link>
        </div>
        <time dateTime={comment.createdAt}>{formatTimestamp(comment.createdAt)}</time>
      </header>
      <p className="owner-message">{comment.body}</p>
      <form action={moderateComment} className="owner-actions">
        <input type="hidden" name="id" value={comment.id} />
        <input type="hidden" name="view" value={view} />
        <input type="hidden" name="page" value={page} />
        {view !== "approved" && <button className="button button-primary" name="operation" value="approved">Approve</button>}
        {view !== "rejected" && (
          <button className="button button-secondary" name="operation" value="rejected">
            {view === "approved" ? "Hide comment" : "Reject"}
          </button>
        )}
      </form>
    </article>
  );
}

export default async function AdminPage({ searchParams }: Props) {
  const params = await searchParams;
  const view = getView(params.view);
  const page = getPage(params.page);
  const commentView = isCommentView(view);
  const response = await ownerRequest(commentView
    ? `/comments?status=${view}&page=${page}`
    : `/messages?view=${view}&page=${page}`);
  const data: Paged<Message | ReviewComment> | undefined = response?.ok ? await response.json() : undefined;

  return (
    <>
      <header className="owner-heading">
        <h1>Owner dashboard</h1>
        <form action={logout}><button className="button button-secondary">Sign out</button></form>
      </header>
      <nav className="owner-tabs" aria-label="Owner dashboard">
        {views.map(({ key, label }) => (
          <Link href={dashboardUrl(key)} aria-current={view === key ? "page" : undefined} key={key}>{label}</Link>
        ))}
      </nav>
      {params.error === "update" && <p className="owner-notice" role="alert">The update could not be saved. Try again.</p>}
      {!data && <p className="owner-notice" role="alert">The dashboard could not load this view. Check the local API and refresh.</p>}
      {data?.items.length === 0 && <p className="owner-notice">{commentView ? "No comments in this queue." : view === "archive" ? "No archived messages." : "Your inbox is empty."}</p>}
      <div className="owner-list">
        {data?.items.map((item) => "postSlug" in item
          ? <CommentCard key={item.id} comment={item} view={view} page={page} />
          : <MessageCard key={item.id} message={item} view={view} page={page} />)}
      </div>
      {(page > 1 || data?.hasMore) && (
        <nav className="owner-actions owner-pagination" aria-label="Pagination">
          {page > 1 && <Link className="text-link" href={dashboardUrl(view, page - 1)}>← Previous</Link>}
          {data?.hasMore && page < 10000 && <Link className="text-link" href={dashboardUrl(view, page + 1)}>Next →</Link>}
        </nav>
      )}
    </>
  );
}
