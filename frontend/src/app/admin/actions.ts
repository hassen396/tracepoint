"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { tracepointRequest } from "@/lib/tracepoint-api";
import { dashboardUrl, getPage, getView, ownerRequest, sessionCookie, sessionCookieOptions } from "./dashboard";

export async function login(_previous: string, form: FormData): Promise<string> {
  const username = form.get("username");
  const password = form.get("password");
  if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
    return "Enter your username and password.";
  }

  const response = await tracepointRequest("/api/v1/admin/login", {
    method: "POST", body: { username: username.trim(), password },
  });
  if (response?.status === 401) return "The username or password is incorrect.";
  if (response?.status === 429) return "Too many sign-in attempts. Try again in a few minutes.";
  if (!response?.ok) return "Sign-in is unavailable. Check the local API and owner settings.";

  const session: { token: string; expiresAt: string } = await response.json();
  (await cookies()).set(sessionCookie, session.token, { ...sessionCookieOptions, expires: new Date(session.expiresAt) });
  redirect("/admin");
}

export async function logout() {
  const cookieStore = await cookies();
  const session = cookieStore.get(sessionCookie)?.value;
  if (session) await tracepointRequest("/api/v1/admin/session", { method: "DELETE", session });
  cookieStore.set(sessionCookie, "", { ...sessionCookieOptions, maxAge: 0 });
  redirect("/admin/login");
}

export async function updateMessage(form: FormData) {
  const id = form.get("id");
  const operation = form.get("operation");
  const view = getView(form.get("view"));
  const page = getPage(form.get("page"));
  if (typeof id !== "string" || typeof operation !== "string") redirect(dashboardUrl(view, page, true));

  const response = await ownerRequest(`/messages/${encodeURIComponent(id)}`, {
    method: "PATCH", body: { action: operation },
  });
  redirect(dashboardUrl(view, page, !response?.ok));
}

export async function moderateComment(form: FormData) {
  const id = form.get("id");
  const status = form.get("operation");
  const view = getView(form.get("view"));
  const page = getPage(form.get("page"));
  if (typeof id !== "string" || (status !== "approved" && status !== "rejected")) redirect(dashboardUrl(view, page, true));

  const response = await ownerRequest(`/comments/${encodeURIComponent(id)}`, {
    method: "PATCH", body: { status },
  });
  redirect(dashboardUrl(view, page, !response?.ok));
}
