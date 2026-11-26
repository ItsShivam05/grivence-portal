"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const complaintsKey = (filters) => ["complaints", filters];

async function http(url, options) {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
}

// Server state: list of complaints for the signed-in officer, cached per filter set.
export function useComplaints(filters) {
  const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
  return useQuery({
    queryKey: complaintsKey(filters),
    queryFn: () => http(`/api/complaints?${params}`).then((b) => b.complaints),
    refetchInterval: 60_000, // background sync: pick up new complaints every minute
    placeholderData: (previous) => previous, // keep old list visible while filters change
  });
}

// Mutation with an optimistic update: the UI changes instantly and rolls back on error.
export function useUpdateStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status, note }) =>
      http(`/api/complaints/${id}`, { method: "PATCH", body: JSON.stringify({ status, note }) }),

    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ["complaints"] });
      const snapshots = queryClient.getQueriesData({ queryKey: ["complaints"] });
      queryClient.setQueriesData({ queryKey: ["complaints"] }, (list) =>
        list?.map((c) => (c.id === id ? { ...c, status } : c))
      );
      return { snapshots };
    },
    onError: (_err, _vars, context) => {
      context?.snapshots.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["complaints"] }),
  });
}
