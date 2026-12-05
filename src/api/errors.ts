import axios from "axios";

export interface NormalizedApiError {
  message: string;
  status?: number;
  fieldErrors?: Record<string, string>;
}

interface SpringFieldError {
  field?: string;
  defaultMessage?: string;
  message?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function normalizeApiError(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): NormalizedApiError {
  if (!axios.isAxiosError(error)) {
    if (error instanceof Error && error.message.trim()) {
      return { message: error.message.trim() };
    }
    return { message: fallback };
  }

  const status = error.response?.status;
  const data = error.response?.data;

  if (!error.response) {
    return {
      message: "Unable to reach the server. Check that the backend is running and try again.",
    };
  }

  const fieldErrors: Record<string, string> = {};
  let message = "";

  if (typeof data === "string" && data.trim()) {
    message = data.trim();
  } else if (isRecord(data)) {
    if (typeof data.message === "string" && data.message.trim()) {
      message = data.message.trim();
    } else if (typeof data.error === "string" && data.error.trim()) {
      message = data.error.trim();
    }

    // Spring Boot MethodArgumentNotValidException / custom validation maps
    if (isRecord(data.fieldErrors)) {
      for (const [key, val] of Object.entries(data.fieldErrors)) {
        if (typeof val === "string" && val.trim()) {
          fieldErrors[key] = val.trim();
        }
      }
    }

    if (Array.isArray(data.errors)) {
      for (const item of data.errors as SpringFieldError[]) {
        if (item?.field && (item.defaultMessage || item.message)) {
          fieldErrors[item.field] = (item.defaultMessage || item.message || "").trim();
        }
      }
    }
  }

  if (!message) {
    if (status === 400) {
      message = "Please check your input and try again.";
    } else if (status === 401) {
      message = "Your session has expired. Please sign in again.";
    } else if (status === 403) {
      message = "You do not have permission to perform this action.";
    } else if (status === 404) {
      message = "The requested resource could not be found.";
    } else if (status === 409) {
      message = "This value is already in use.";
    } else if (status && status >= 500) {
      message = "The server encountered an error. Please try again shortly.";
    } else {
      message = fallback;
    }
  }

  return {
    message,
    status,
    fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
  };
}

export function getErrorMessage(error: unknown, fallback?: string): string {
  return normalizeApiError(error, fallback).message;
}
