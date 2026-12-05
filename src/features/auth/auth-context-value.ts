import { createContext } from "react";
import type { UserProfile } from "@/api/types";

export interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  refreshUser: (
    fallbackEmail?: string | null,
    fallbackId?: string | number | null
  ) => Promise<UserProfile>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
