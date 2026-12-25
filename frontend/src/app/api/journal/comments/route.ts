import { isPublishedJournalPost } from "@/lib/journal-comments";
import { tracepointRequest } from "@/lib/tracepoint-api";

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  if (!slug || !await isPublishedJournalPost(slug)) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }

  const upstream = await tracepointRequest(`/api/v1/journal/${encodeURIComponent(slug)}/comments`);
  if (!upstream?.ok) {
    return Response.json({ error: "comments_unavailable" }, { status: 503 });
  }
  return Response.json(await upstream.json(), { headers: { "Cache-Control": "no-store" } });
}
