// Visual progress tracker: Submitted → In Progress → Resolved (or Rejected).
const STEPS = ["SUBMITTED", "IN_PROGRESS", "RESOLVED"];
const LABELS = { SUBMITTED: "Submitted", IN_PROGRESS: "In progress", RESOLVED: "Resolved" };

export default function StatusStepper({ status }) {
  if (status === "REJECTED") {
    return (
      <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        ✕ This complaint was rejected by the department. See the status history for the reason.
      </p>
    );
  }

  const current = STEPS.indexOf(status);

  return (
    <ol className="flex items-center" aria-label="Complaint progress">
      {STEPS.map((step, i) => {
        const done = i < current || status === "RESOLVED";
        const active = i === current && status !== "RESOLVED";
        return (
          <li key={step} className={`flex items-center ${i < STEPS.length - 1 ? "flex-1" : ""}`} aria-current={i === current ? "step" : undefined}>
            <div className="flex flex-col items-center gap-1">
              <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors
                ${done ? "bg-green-600 text-white" : active ? "bg-blue-700 text-white ring-4 ring-blue-200" : "bg-slate-200 text-slate-500"}`}>
                {done ? "✓" : i + 1}
              </span>
              <span className={`whitespace-nowrap text-xs ${done || active ? "font-medium text-slate-800" : "text-slate-400"}`}>{LABELS[step]}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className="mx-2 mb-5 h-1 flex-1 rounded bg-slate-200">
                <div className={`h-1 rounded bg-green-600 transition-all duration-700 ${i < current || status === "RESOLVED" ? "w-full" : "w-0"}`} />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
