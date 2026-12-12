
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  createShortLink,
  deleteLink,
  getAllLinks,
} from "@/api/links";

import { getErrorMessage } from "@/api/errors";
import type { ShortLink, UrlDTO } from "@/api/types";
import { useAuth } from "@/features/auth/use-auth";

export function linksQueryKey(email?: string) {
  return ["links", email ?? "anonymous"] as const;
}

// Fetch all links for the authenticated user
export function useLinksQuery() {
  const { user } = useAuth();
  const email = user?.email ?? "";

  return useQuery({
    queryKey: linksQueryKey(email),
    queryFn: () => getAllLinks(),
    enabled: Boolean(email),
    refetchOnWindowFocus: true,
  });
}

// Create a short link
export function useCreateLinkMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (dto: UrlDTO) => createShortLink(dto),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: linksQueryKey(user?.email),
      });

      toast.success("Short link created");
    },

    onError: (error) => {
      toast.error(
        getErrorMessage(error, "Could not create short link.")
      );
    },
  });
}

// Delete a short link
export function useDeleteLinkMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const key = linksQueryKey(user?.email);

  return useMutation({
    mutationFn: (id: string) => deleteLink(id),

    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: key });

      const previous =
        queryClient.getQueryData<ShortLink[]>(key);

      // Optimistically remove the link from the UI
      if (previous) {
        queryClient.setQueryData<ShortLink[]>(
          key,
          previous.filter((item) => item.code !== id && item.id !== id)
        );
      }

      return { previous };
    },

    onError: (error, _id, context) => {
      // Restore previous data if deletion fails
      if (context?.previous) {
        queryClient.setQueryData(key, context.previous);
      }

      toast.error(
        getErrorMessage(
          error,
          "Could not delete link. Please try again."
        )
      );
    },

    onSuccess: () => {
      toast.success("Link deleted");
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: key });
    },
  });
}
