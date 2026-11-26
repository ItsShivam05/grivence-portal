"use client";

import { STATUSES, STATUS_LABELS } from "@/lib/constants";

// Reusable controlled <select> for complaint status.
export default function StatusSelect({ value, onChange, id, label = "Status", includeAll = false, disabled }) {
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm"
      >
        {includeAll && <option value="">All statuses</option>}
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABELS[s]}
          </option>
        ))}
      </select>
    </>
  );
}
