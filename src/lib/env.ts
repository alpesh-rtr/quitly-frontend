const DEFAULT_API_BASE_URL = "http://localhost:8080";

function stripTrailingSlashes(value: string): string {
  return value.replace(/\/+$/, "");
}

export const API_BASE_URL = stripTrailingSlashes(
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
);

export const SHORT_DOMAIN = stripTrailingSlashes(
  import.meta.env.VITE_SHORT_DOMAIN ||
    import.meta.env.VITE_SHORT_URL_BASE ||
    API_BASE_URL
);

export const SHORT_DOMAIN_HOST = SHORT_DOMAIN.replace(/^https?:\/\//i, "");

export const GOOGLE_OAUTH_URL = `${API_BASE_URL}/oauth2/authorization/google`;

export function buildShortUrl(codeOrUrl: string): string {
  const value = codeOrUrl.trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  return `${SHORT_DOMAIN}/${value.replace(/^\/+/, "")}`;
}

export function extractShortCode(codeOrUrl: string): string {
  const value = codeOrUrl.trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value);
      return parsed.pathname.replace(/^\/+/, "");
    } catch {
      return value;
    }
  }
  return value.replace(/^\/+/, "");
}
