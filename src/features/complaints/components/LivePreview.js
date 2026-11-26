"use client";

import { useDeferredValue, useMemo } from "react";
import { categorize, detectPriority } from "@/lib/analysis/categorize";
import { CATEGORIES } from "@/lib/constants";
import { PriorityBadge } from "@/components/ui/Badge";

// Runs the same (pure) categoriser the server uses, live as the citizen types.
export default function LivePreview({ text }) {
  // useDeferredValue keeps typing smooth – analysis lags slightly behind keystrokes.
  const deferredText = useDeferredValue(text);
  const result = useMemo(() => {
    const { category, confidence } = categorize(deferredText, CATEGORIES);
    return { ...CATEGORIES[category], key: category, confidence, priority: detectPriority(deferredText) };
  }, [deferredText]);

  const hasText = deferredText.trim().length >= 5;

  return (
    <aside aria-live="polite" className="rounded-lg border border-blue-100 bg-blue-50/60 p-4">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-blue-900">
        <span aria-hidden="true">🤖</span> Live analysis preview
      </h2>
      {!hasText ? (
        <p className="mt-2 text-sm text-slate-500">Start describing the issue to see where it will be routed.</p>
      ) : (
        <dl key={result.key} className="mt-3 animate-pop space-y-2 text-sm">
          <div>
            <dt className="text-xs text-slate-500">Category</dt>
            <dd className="font-medium text-slate-900">{result.label}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Will be routed to</dt>
            <dd className="font-medium text-slate-900">{result.department}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Priority</dt>
            <dd><PriorityBadge priority={result.priority} /></dd>
          </div>
          {result.key !== "OTHER" && (
            <div>
              <dt className="text-xs text-slate-500">Confidence</dt>
              <dd className="mt-1 h-1.5 rounded-full bg-blue-100">
                <div className="h-1.5 rounded-full bg-blue-600 transition-all duration-500" style={{ width: `${result.confidence}%` }} />
              </dd>
            </div>
          )}
        </dl>
      )}
      <p className="mt-3 text-xs text-slate-400">Photo checks for duplicates & editing run after you submit.</p>
    </aside>
  );
}
