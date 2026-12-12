/**
 * OpenAPI DTOs derived directly from http://localhost:8080/v3/api-docs
 */

export interface UrlDTO {
  url: string;
  alias?: string | null;
}

export interface UserDTO {
  email: string;
  password?: string;
}

export interface PasswordDTO {
  token?: string;
  newPassword?: string;
}

/**
 * Backend response wrapper commonly returned by Spring controllers.
 */
export interface ApiResponse<T = unknown> {
  data?: T;
  message?: string;
  error?: string;
  success?: boolean;
  status?: number;
}

export interface AuthSessionData {
  accessToken?: string;
  token?: string;
  id?: string | number | null;
  userId?: string | number | null;
  email?: string;
}

export interface UserProfile {
  id?: string | number | null;
  email: string;
  provider?: string;
  emailVerified?: boolean;
  isPremium?: boolean;
  createdAt?: string;
}

export interface ShortLink {
  id: string;
  code: string;
  shortUrl: string;
  originalUrl: string;
  alias: string | null;
  isCustom: boolean;
  createdAt: string | null;
  clicks?: number;
}

export interface CreateLinkResult {
  shortUrl: string;
  code: string;
}
