"use server";

import { isPublishedJournalPost } from "@/lib/journal-comments";
import { tracepointRequest } from "@/lib/tracepoint-api";

export type CommentResult = { status: "idle" | "received" | "error"; message: string };

export async function submitComment(slug: string, id: string, form: FormData): Promise<CommentResult> {
  const name = form.get("name");
  const body = form.get("body");
  if (typeof name !== "string" || typeof body !== "string" || !await isPublishedJournalPost(slug)) {
    return { status: "error", message: "Check your name and comment, then try again." };
  }

  const response = await tracepointRequest(`/api/v1/journal/${encodeURIComponent(slug)}/comments`, {
    method: "POST", body: { id, name, body },
  });

  if (response?.status === 202) {
    return { status: "received", message: "Your comment was submitted for approval." };
  }
  if (response?.status === 429) {
    return { status: "error", message: "Too many comments were submitted. Try again later." };
  }
  if (response?.status === 400 || response?.status === 413) {
    return { status: "error", message: "Use up to 60 characters for your name and 2,000 for your comment." };
  }
  return { status: "error", message: "I couldn’t confirm the submission. Try again." };
}
