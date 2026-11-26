"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

const EMPTY = { title: "", description: "", address: "", latitude: "", longitude: "" };

// Lightweight global state with Zustand: the complaint draft survives
// navigation and page reloads (persisted to localStorage).
export const useDraftStore = create(
  persist(
    (set) => ({
      draft: EMPTY,
      setField: (name, value) => set((state) => ({ draft: { ...state.draft, [name]: value } })),
      setLocation: (latitude, longitude) =>
        set((state) => ({ draft: { ...state.draft, latitude: String(latitude), longitude: String(longitude) } })),
      reset: () => set({ draft: EMPTY }),
    }),
    // skipHydration: we rehydrate in an effect to avoid SSR/client markup mismatch.
    { name: "complaint-draft", skipHydration: true }
  )
);
