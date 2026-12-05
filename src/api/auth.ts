import { apiClient, setAccessToken } from "./client";
import { extractEmailFromJwt } from "./user";
import type { ApiResponse, AuthSessionData, PasswordDTO, UserDTO } from "./types";

function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isJwtString(value: string): boolean {
  return value.trim().split(".").length === 3;
}

function unwrapSession(payload: unknown): AuthSessionData {
  if (typeof payload === "string") {
    const trimmed = payload.trim();
    if (isJwtString(trimmed)) {
      return {
        accessToken: trimmed,
        email: extractEmailFromJwt(trimmed) ?? undefined,
      };
    }
    if (looksLikeEmail(trimmed)) {
      return { email: trimmed };
    }
    return {};
  }

  if (!payload || typeof payload !== "object") return {};
  const wrapped = payload as ApiResponse<unknown> & Record<string, unknown>;

  if (typeof wrapped.data === "string") {
    const trimmed = wrapped.data.trim();
    if (isJwtString(trimmed)) {
      return {
        accessToken: trimmed,
        email: extractEmailFromJwt(trimmed) ?? undefined,
      };
    }
    if (looksLikeEmail(trimmed)) {
      return { email: trimmed };
    }
  }

  const inner =
    wrapped.data && typeof wrapped.data === "object"
      ? (wrapped.data as Record<string, unknown>)
      : wrapped;

  const userObj =
    inner.user && typeof inner.user === "object"
      ? (inner.user as Record<string, unknown>)
      : null;

  const accessToken =
    (inner.accessToken as string | undefined) ??
    (inner.access_token as string | undefined) ??
    (inner.token as string | undefined) ??
    (inner.jwt as string | undefined);

  const rawEmail =
    (inner.email as string | undefined) ??
    (userObj?.email as string | undefined) ??
    (wrapped.email as string | undefined) ??
    extractEmailFromJwt(accessToken) ??
    undefined;

  return {
    accessToken,
    token: inner.token as string | undefined,
    id: (inner.id ?? inner.userId ?? userObj?.id ?? null) as string | number | null,
    userId: (inner.userId ?? userObj?.id) as string | number | null | undefined,
    email: rawEmail,
  };
}

export async function signUp(dto: Required<UserDTO>): Promise<AuthSessionData> {
  const response = await apiClient.post("/auth/v1/sign-up", {
    email: dto.email.trim(),
    password: dto.password,
  });

  const session = unwrapSession(response.data);
  const token = session.accessToken ?? session.token ?? null;
  if (token) {
    setAccessToken(token);
  }
  return session;
}

export async function signIn(dto: Required<UserDTO>): Promise<AuthSessionData> {
  const response = await apiClient.post("/auth/v1/sign-in", {
    email: dto.email.trim(),
    password: dto.password,
  });

  const session = unwrapSession(response.data);
  const token = session.accessToken ?? session.token ?? null;
  setAccessToken(token);
  return session;
}

export async function signOut(): Promise<void> {
  try {
    await apiClient.post("/auth/v1/sign-out");
  } finally {
    setAccessToken(null);
  }
}

let activeRefreshPromise: Promise<AuthSessionData> | null = null;

export async function refreshSession(): Promise<AuthSessionData> {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  activeRefreshPromise = (async () => {
    const response = await apiClient.get("/auth/v1/refresh");
    const session = unwrapSession(response.data);
    const token = session.accessToken ?? session.token ?? null;
    if (token) {
      setAccessToken(token);
    }
    return session;
  })().finally(() => {
    activeRefreshPromise = null;
  });

  return activeRefreshPromise;
}



export async function forgotPassword(email: string): Promise<string> {
  const dto: UserDTO = { email: email.trim() };
  const response = await apiClient.post("/auth/v1/forgot-password", dto);
  const body = response.data as ApiResponse<string> | string;
  if (typeof body === "string" && body.trim()) return body.trim();
  if (body && typeof body === "object" && typeof body.message === "string" && body.message.trim()) {
    return body.message.trim();
  }
  return "If an account exists for that email, a reset link is on its way.";
}

/**
 * Note: In /v3/api-docs, POST /auth/v1/update-password has operationId "resetPassword"
 * and accepts PasswordDTO { token, newPassword }. This completes the emailed reset flow.
 */
export async function completePasswordReset(dto: Required<PasswordDTO>): Promise<string> {
  const response = await apiClient.post("/auth/v1/update-password", {
    token: dto.token,
    newPassword: dto.newPassword,
  });
  const body = response.data as ApiResponse<string> | string;
  if (typeof body === "string" && body.trim()) return body.trim();
  if (body && typeof body === "object" && typeof body.message === "string" && body.message.trim()) {
    return body.message.trim();
  }
  return "Your password has been updated.";
}

/**
 * TODO (Backend): In /v3/api-docs, POST /auth/v1/reset-password currently declares no
 * requestBody (operationId "forgotPassword"), and PasswordDTO lacks a currentPassword field.
 * Wired here with PasswordDTO so the Profile change-password form works once the backend
 * accepts a PasswordDTO (or dedicated ChangePasswordDTO) on this endpoint.
 */
export async function updateLoggedInPassword(dto: { newPassword: string }): Promise<string> {
  const response = await apiClient.post("/auth/v1/reset-password", {
    newPassword: dto.newPassword,
  });
  const body = response.data as ApiResponse<string> | string;
  if (typeof body === "string" && body.trim()) return body.trim();
  if (body && typeof body === "object" && typeof body.message === "string" && body.message.trim()) {
    return body.message.trim();
  }
  return "Password updated.";
}

export async function resendVerificationEmail(email: string): Promise<string> {
  const response = await apiClient.get("/auth/v1/resend-email", {
    params: { email: email.trim() },
  });
  const body = response.data as ApiResponse<string> | string;
  if (typeof body === "string" && body.trim()) return body.trim();
  if (body && typeof body === "object" && typeof body.message === "string" && body.message.trim()) {
    return body.message.trim();
  }
  return "Verification email resent. Check your inbox.";
}
