import { STATUS_LABELS } from "@/lib/constants";

const TONES = {
  gray: "bg-slate-100 text-slate-700",
  blue: "bg-blue-100 text-blue-800",
  green: "bg-green-100 text-green-800",
  red: "bg-red-100 text-red-800",
  amber: "bg-amber-100 text-amber-800",
};

export default function Badge({ tone = "gray", children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${TONES[tone]}`}>
      {children}
    </span>
  );
}

const STATUS_TONE = { SUBMITTED: "gray", IN_PROGRESS: "blue", RESOLVED: "green", REJECTED: "red" };
const PRIORITY_TONE = { LOW: "gray", MEDIUM: "amber", HIGH: "red" };

export const StatusBadge = ({ status }) => <Badge tone={STATUS_TONE[status]}>{STATUS_LABELS[status]}</Badge>;
export const PriorityBadge = ({ priority }) => <Badge tone={PRIORITY_TONE[priority]}>{priority} priority</Badge>;

export function FlagBadges({ complaint }) {
  return (
    <>
      {complaint.isDuplicate && <Badge tone="amber">Possible duplicate</Badge>}
      {complaint.isSuspicious && <Badge tone="red">Suspicious image</Badge>}
    </>
  );
}
