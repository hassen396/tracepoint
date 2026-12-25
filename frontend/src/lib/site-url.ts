const configuredUrl = process.env.SITE_URL?.trim();

function parseOrigin(value: string) {
  const url = URL.parse(value);
  if (
    !url ||
    (url.protocol !== "https:" && url.protocol !== "http:") ||
    url.href !== `${url.origin}/`
  ) {
    throw new Error("SITE_URL must be an HTTP(S) origin, such as https://portfolio.example.com.");
  }
  return url;
}

export const siteUrl = configuredUrl ? parseOrigin(configuredUrl) : undefined;
