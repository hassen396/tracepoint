import approvedComment from "@/assets/tracepoint/approved-comment.png";
import draftPreview from "@/assets/tracepoint/draft-preview.png";
import inbox from "@/assets/tracepoint/inbox.png";
import pendingComment from "@/assets/tracepoint/pending-comment.png";

export const tracepointWorkflows = [
  {
    title: "Private inbox",
    description: "After signing in, the owner can read contact messages, reply by email, and archive or restore messages. Read status and archives are stored in PostgreSQL.",
    screenshots: [
      {
        image: inbox,
        alt: "Owner dashboard with two sample contact messages, one unread, and controls for read status and archiving.",
        caption: "Inbox with sample messages in read and unread states.",
      },
    ],
  },
  {
    title: "Comment approval",
    description: "Journal submissions start in the pending queue. The owner can approve or reject them. Approved comments appear on the post, and the owner can hide them later.",
    screenshots: [
      {
        image: pendingComment,
        alt: "Pending comments queue with a sample comment and Approve and Reject buttons.",
        caption: "A sample comment waiting for an owner decision.",
      },
      {
        image: approvedComment,
        alt: "Public Journal comments section showing the same sample comment after approval.",
        caption: "The same comment on the public post after approval.",
      },
    ],
  },
  {
    title: "Markdown draft preview",
    description: "The Drafts tab reads Markdown files marked as drafts. A signed-in owner can preview headings, code blocks, and other post formatting, then refresh after saving edits.",
    screenshots: [
      {
        image: draftPreview,
        alt: "Private draft preview of When a request retries, showing a draft indicator, article headings, and a SQL code block.",
        caption: "A sample Markdown draft rendered with the Journal article layout.",
      },
    ],
  },
] as const;

export const retryTest = {
  requestCount: 6,
  storedRows: 1,
  outcomes: [
    { status: "201 Created", count: 1, description: "A new message was saved." },
    { status: "200 OK", count: 5, description: "An identical message had already been saved." },
  ],
} as const;
