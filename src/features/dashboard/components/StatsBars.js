"use client";

import { STATUS_LABELS } from "@/lib/constants";

const COLORS = { SUBMITTED: "bg-slate-500", IN_PROGRESS: "bg-blue-600", RESOLVED: "bg-green-600", REJECTED: "bg-red-600" };

// Simple CSS bar chart (lazy-loaded with next/dynamic from the dashboard).
export default function StatsBars({ counts, total }) {
  return (
    <div className="space-y-2">
      {Object.entries(STATUS_LABELS).map(([key, label]) => {
        const value = counts[key] ?? 0;
        const pct = total ? Math.round((value / total) * 100) : 0;
        return (
          <div key={key}>
            <div className="flex justify-between text-xs text-slate-600">
              <span>{label}</span>
              <span>{value} ({pct}%)</span>
            </div>
            <div className="h-2 rounded bg-slate-100">
              <div className={`h-2 rounded ${COLORS[key]}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
