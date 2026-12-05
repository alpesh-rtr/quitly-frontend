import { z } from "zod";

export const passwordFieldSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.");

export interface PasswordStrength {
  label: string;
  score: number;
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) return { label: "Use at least 8 characters.", score: 0 };
  let score = 1;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (password.length < 8) return { label: "Too short — minimum 8 characters.", score: 1 };
  if (score <= 2) return { label: "Fair — add a number or symbol for stronger security.", score: 2 };
  if (score === 3) return { label: "Good password strength.", score: 3 };
  return { label: "Strong password.", score: 4 };
}
