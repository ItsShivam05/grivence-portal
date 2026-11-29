import Link from "next/link";
import Card from "@/components/ui/Card";

function ScoreBar({ score }) {
  const color = score >= 80 ? "bg-green-600" : score >= 60 ? "bg-amber-500" : "bg-red-600";
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="font-medium text-slate-700">Image authenticity score</span>
        <span className="font-semibold">{score}/100</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-slate-200" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score} aria-label="Authenticity score">
        <div className={`h-2 rounded-full ${color}`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

export default function AnalysisReport({ complaint, showLinked = false }) {
  return (
    <Card as="section" aria-labelledby="analysis-heading">
      <h2 id="analysis-heading" className="mb-3 font-semibold text-slate-900">🤖 Automated analysis</h2>
      <ScoreBar score={complaint.authenticity} />
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-700">
        {complaint.analysisNotes.map((note, i) => (
          <li key={i}>{note}</li>
        ))}
      </ul>
      {showLinked && (
        <p className="mt-3 text-sm">
          Linked complaint:{" "}
          <Link className="text-blue-700 underline" href={`/complaints/${complaint.duplicateOfId}`}>
            #{complaint.duplicateOfId.slice(-6)}
          </Link>
        </p>
      )}
      <p className="mt-3 text-xs text-slate-500">
        Heuristic checks (perceptual hashing, metadata & error-level analysis) – officers make the final decision.
      </p>
    </Card>
  );
}
