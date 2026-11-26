"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { ErrorState } from "@/components/ui/States";

// Error UI: an error boundary for this route segment.
export default function ComplaintError({ error, retry }) {
  useEffect(() => {
    console.error(error); // hook-point for an error reporting service
  }, [error]);

  return <ErrorState message="We couldn't load this complaint." onRetry={() => retry()} />;
}
