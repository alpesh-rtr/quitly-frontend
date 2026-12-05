import { useQuery } from "@tanstack/react-query";
import { getUserProfile } from "@/api/user";
import { useAuth } from "@/features/auth/use-auth";

export function useUserProfileQuery() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["user", "profile", user?.email ?? "anonymous"],
    queryFn: () => getUserProfile(user?.email),
  });
}
