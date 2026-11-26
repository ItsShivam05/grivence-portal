"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export const ME_KEY = ["me"];

// Custom hook: the signed-in user as server state (fetched from a Route Handler).
export function useCurrentUser() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      const res = await fetch("/api/me");
      if (!res.ok) throw new Error("Failed to load session");
      const { user } = await res.json();
      return user; // null when signed out
    },
  });
}

// Stable callback (useCallback) so it is safe to use in effect dependency arrays.
export function useRefreshUser() {
  const queryClient = useQueryClient();
  return useCallback(() => queryClient.invalidateQueries({ queryKey: ME_KEY }), [queryClient]);
}
