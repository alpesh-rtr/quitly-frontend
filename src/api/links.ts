import { buildShortUrl, extractShortCode } from "@/lib/env";
import { apiClient } from "./client";
import type { ApiResponse, CreateLinkResult, ShortLink, UrlDTO } from "./types";

interface RawLinkItem {
  id?: string | number;
  urlId?: string | number;
  uuid?: string;
  shortUrl?: string;
  shortenedUrl?: string;
  short_url?: string;
  shortCode?: string;
  short_code?: string;
  code?: string;
  alias?: string | null;
  originalUrl?: string;
  originalURL?: string;
  original_url?: string;
  longUrl?: string;
  destinationUrl?: string;
  destination?: string;
  url?: string;
  createdAt?: string | null;
  created_at?: string | null;
  clicks?: number;
  clickCount?: number;
  click_count?: number;
}

function extractRows(payload: unknown): RawLinkItem[] {
  if (Array.isArray(payload)) return payload as RawLinkItem[];
  if (!payload || typeof payload !== "object") {
    throw new Error("Unexpected response from /get-all-links.");
  }

  const record = payload as Record<string, unknown>;
  const candidates = [
    record.data,
    record.links,
    record.urls,
    record.content,
    record.items,
  ];

  const match = candidates.find(Array.isArray);
  if (!match) {
    throw new Error("Unexpected response format from /get-all-links.");
  }

  return match as RawLinkItem[];
}

function normalizeLink(item: RawLinkItem, index: number): ShortLink {
  const rawShort =
    item.shortUrl ??
    item.shortenedUrl ??
    item.short_url ??
    item.shortCode ??
    item.short_code ??
    item.code ??
    item.alias ??
    "";

  const shortUrl = rawShort ? buildShortUrl(String(rawShort)) : "";
  const code =
    (item.shortCode ?? item.short_code ?? item.code ?? item.alias ?? "").trim() ||
    extractShortCode(shortUrl);

  const originalUrl =
    item.originalUrl ??
    item.originalURL ??
    item.original_url ??
    item.longUrl ??
    item.destinationUrl ??
    item.destination ??
    item.url ??
    "";

  const clicksRaw = item.clicks ?? item.clickCount ?? item.click_count;
  const clicks = typeof clicksRaw === "number" && Number.isFinite(clicksRaw) ? clicksRaw : undefined;

  return {
    id: String(item.id ?? item.urlId ?? item.uuid ?? (code || `link-${index}`)),
    code,
    shortUrl,
    originalUrl: String(originalUrl),
    alias: item.alias ? String(item.alias) : null,
    createdAt: item.createdAt ?? item.created_at ?? null,
    clicks,
  };
}

export async function getAllLinks(email: string): Promise<ShortLink[]> {
  const response = await apiClient.get("/get-all-links", {
    params: { email },
  });
  return extractRows(response.data).map(normalizeLink);
}

export async function createPublicShortLink(url: string): Promise<CreateLinkResult> {
  const response = await apiClient.post("/url/shorten", {
    url: url.trim(),
  });
  return parseCreateLinkResponse(response.data);
}

export async function createShortLink(dto: UrlDTO): Promise<CreateLinkResult> {
  const trimmedAlias = dto.alias?.trim();
  const payload: UrlDTO = trimmedAlias
    ? { url: dto.url.trim(), alias: trimmedAlias }
    : { url: dto.url.trim() };

  const response = await apiClient.post("/url/shorten", payload);
  return parseCreateLinkResponse(response.data);
}

function parseCreateLinkResponse(data: unknown): CreateLinkResult {
  const body = data as ApiResponse<unknown> | string | Record<string, unknown>;

  let rawValue = "";
  if (typeof body === "string") {
    rawValue = body;
  } else if (body && typeof body === "object") {
    const inner = (body as ApiResponse<unknown>).data ?? body;
    if (typeof inner === "string") {
      rawValue = inner;
    } else if (inner && typeof inner === "object") {
      const obj = inner as RawLinkItem;
      rawValue =
        obj.shortUrl ??
        obj.shortenedUrl ??
        obj.short_url ??
        obj.shortCode ??
        obj.code ??
        obj.alias ??
        "";
    }
  }

  const shortUrl = buildShortUrl(rawValue);
  if (!shortUrl) {
    throw new Error("The server did not return a valid short URL.");
  }

  return {
    shortUrl,
    code: extractShortCode(shortUrl),
  };
}

/**
 * TODO (Backend): No DELETE endpoint exists in /v3/api-docs yet.
 * Built against DELETE /url/{id} so optimistic deletion and confirmation UI
 * are ready as soon as the backend controller implements it.
 */
export async function deleteLink(id: string): Promise<void> {
  await apiClient.delete(`/url/${encodeURIComponent(id)}`);
}
