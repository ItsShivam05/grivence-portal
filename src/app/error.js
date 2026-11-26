"use client";

import { useEffect } from "react";

export default function GlobalSegmentError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="py-20 text-center">
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-sm text-slate-600">Please try again. If the problem persists, contact support.</p>
      <button onClick={() => retry()} className="mt-6 rounded-md bg-blue-700 px-4 py-2 text-sm text-white">
        Try again
      </button>
    </div>
  );
}
