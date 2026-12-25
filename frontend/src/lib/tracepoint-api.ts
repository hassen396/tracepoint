import "server-only";

import { contactApiConfig } from "@/lib/contact-api";

export async function tracepointRequest(path: string, options?: {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: object;
  session?: string;
}): Promise<Response | undefined> {
  const config = contactApiConfig();
  if (!config) return undefined;

  const headers = new Headers({ Authorization: `Bearer ${config.token}` });
  if (options?.body) headers.set("Content-Type", "application/json");
  if (options?.session) headers.set("X-Tracepoint-Session", options.session);

  try {
    return await fetch(new URL(path, config.endpoint), {
      method: options?.method ?? "GET",
      headers,
      body: options?.body ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(7_000),
    });
  } catch {
    return undefined;
  }
}
