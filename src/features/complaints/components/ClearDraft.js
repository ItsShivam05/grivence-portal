"use client";

import { useEffect, useRef } from "react";
import { useDraftStore } from "../store/draftStore";
import { useToast } from "@/context/ToastContext";

// Rendered after a successful submission: clears the saved draft once.
export default function ClearDraft() {
  const reset = useDraftStore((s) => s.reset);
  const { notify } = useToast();
  const done = useRef(false); // guards against StrictMode's double effect run in dev

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    reset();
    notify("Complaint submitted and routed to the department");
  }, [reset, notify]);

  return null;
}
