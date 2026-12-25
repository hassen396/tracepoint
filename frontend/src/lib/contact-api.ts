import "server-only";

export function contactApiConfig() {
  const rawUrl = process.env.CONTACT_API_URL?.trim();
  const token = process.env.CONTACT_API_TOKEN?.trim();
  if (!rawUrl || !token || token.length < 32) return undefined;

  const origin = URL.parse(rawUrl);
  if (!origin || !["http:", "https:"].includes(origin.protocol) || origin.href !== `${origin.origin}/`) {
    return undefined;
  }

  return { endpoint: new URL("/api/v1/contact-messages", origin), token };
}
