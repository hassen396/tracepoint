import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { siteUrl } from "@/lib/site-url";
import { tracepointRequest } from "@/lib/tracepoint-api";

export const sessionCookie = "tracepoint_owner";
export const sessionCookieOptions = {
  path: "/admin",
  httpOnly: true,
  sameSite: "lax",
  secure: siteUrl?.protocol === "https:",
} as const;

export type Message = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  readAt: string | null;
  archivedAt: string | null;
};

export type ReviewComment = {
  id: string;
  name: string;
  body: string;
  postSlug: string;
  createdAt: string;
};

export const views = [
  { key: "inbox", label: "Inbox" },
  { key: "archive", label: "Archived" },
  { key: "pending", label: "Pending comments" },
  { key: "approved", label: "Published comments" },
  { key: "rejected", label: "Rejected comments" },
  { key: "drafts", label: "Drafts" },
] as const;

export type View = (typeof views)[number]["key"];
export function isCommentView(view: Exclude<View, "drafts">) {
  return view !== "inbox" && view !== "archive";
}

export type Paged<T> = { items: T[]; hasMore: boolean };

export function getView(value: unknown): View {
  return views.find(({ key }) => key === value)?.key ?? "inbox";
}

export function getPage(value: unknown): number {
  if (typeof value !== "string" || !/^\d{1,5}$/.test(value)) return 1;
  return Math.max(1, Math.min(10000, Number(value)));
}

export function dashboardUrl(view: View, page = 1, error = false) {
  const query = new URLSearchParams({ view });
  if (page !== 1) query.set("page", String(page));
  if (error) query.set("error", "update");
  return `/admin?${query}`;
}

export async function ownerRequest(path: string, options?: {
  method?: "GET" | "DELETE" | "PATCH";
  body?: object;
}) {
  const session = (await cookies()).get(sessionCookie)?.value;
  if (!session) redirect("/admin/login");

  const response = await tracepointRequest(`/api/v1/admin${path}`, { ...options, session });
  if (response?.status === 401) redirect("/admin/login");
  return response;
}

const dateFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function formatTimestamp(value: string) {
  return `${dateFormatter.format(new Date(value))} UTC`;
}
