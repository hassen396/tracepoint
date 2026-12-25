"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitComment, type CommentResult } from "./comment-action";

type Comment = { id: string; name: string; body: string; createdAt: string };

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });
const initialResult: CommentResult = { status: "idle", message: "" };
const empty = { name: "", body: "" };

export function JournalComments({ slug }: { slug: string }) {
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [fields, setFields] = useState(empty);
  const submission = useRef<{ key: string; id: string } | null>(null);
  const [result, action, pending] = useActionState(async (_previous: CommentResult, form: FormData) => {
    const key = JSON.stringify([form.get("name"), form.get("body")]);
    if (submission.current?.key !== key) {
      submission.current = { key, id: crypto.randomUUID() };
    }
    const next = await submitComment(slug, submission.current.id, form).catch((): CommentResult => ({
      status: "error", message: "I couldn’t confirm the submission. Try again.",
    }));
    if (next.status === "received") {
      submission.current = null;
      setFields(empty);
    }
    return next;
  }, initialResult);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/journal/comments?slug=${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("comments unavailable");
        const list: { items: Comment[] } = await response.json();
        if (!controller.signal.aborted) setComments(list.items);
      })
      .catch(() => {
        if (!controller.signal.aborted) setUnavailable(true);
      });
    return () => controller.abort();
  }, [slug]);

  return (
    <section className="journal-comments" aria-labelledby="comments-title">
      <h2 id="comments-title">Comments</h2>
      {!comments && <p className="comment-info" role="status">{unavailable ? "Comments are unavailable right now." : "Loading comments…"}</p>}
      {comments && (
        <>
          {comments.length === 0 && <p className="comment-info">No comments yet.</p>}
          <ol className="comment-list" role="list">
            {comments.map((comment) => (
              <li key={comment.id}>
                <header>
                  <strong>{comment.name}</strong>
                  <time dateTime={comment.createdAt}>{dateFormat.format(new Date(comment.createdAt))}</time>
                </header>
                <p>{comment.body}</p>
              </li>
            ))}
          </ol>
          <form action={action} aria-busy={pending} className="journal-comment-form">
            <h3>Leave a comment</h3>
            <p className="comment-info">Your comment appears after approval.</p>
            <fieldset disabled={pending}>
              <div className="contact-field">
                <label htmlFor="comment-name">Name</label>
                <input id="comment-name" name="name" autoComplete="nickname" maxLength={60} required
                  value={fields.name} onChange={(event) => setFields({ ...fields, name: event.target.value })} />
              </div>
              <div className="contact-field">
                <label htmlFor="comment-body">Comment</label>
                <textarea id="comment-body" name="body" rows={4} maxLength={2000} required
                  value={fields.body} onChange={(event) => setFields({ ...fields, body: event.target.value })} />
              </div>
              <button className="button button-primary" type="submit">{pending ? "Submitting…" : "Submit comment"}</button>
            </fieldset>
          </form>
          <p className="comment-info" role="status">{result.message}</p>
        </>
      )}
    </section>
  );
}
