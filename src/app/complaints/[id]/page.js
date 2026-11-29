import { notFound } from "next/navigation";
import ImageLightbox from "@/features/complaints/components/ImageLightbox";
import StatusStepper from "@/features/complaints/components/StatusStepper";
import { requireUser, canViewComplaint, isStaff } from "@/lib/auth";
import { getComplaint, toDTO } from "@/features/complaints/queries";
import AnalysisReport from "@/features/complaints/components/AnalysisReport";
import StatusTimeline from "@/features/complaints/components/StatusTimeline";
import ClearDraft from "@/features/complaints/components/ClearDraft";
import StatusUpdater from "@/features/dashboard/components/StatusUpdater";
import Card from "@/components/ui/Card";
import { StatusBadge, PriorityBadge, FlagBadges } from "@/components/ui/Badge";
import { CATEGORIES, TIME_ZONE } from "@/lib/constants";

// Dynamic route metadata (titles per complaint)
export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: `Complaint #${id.slice(-6)}`, robots: { index: false } };
}

export default async function ComplaintDetailPage({ params, searchParams }) {
  const { id } = await params;
  const { new: isNew } = await searchParams;
  const user = await requireUser();

  const record = await getComplaint(id);
  if (!record) notFound();
  // Unauthorised users get a 404 so complaint IDs can't be probed.
  if (!canViewComplaint(user, record)) notFound();

  const complaint = toDTO(record);
  const staff = isStaff(user);
  // Only link to the original complaint if this user is allowed to open it.
  const linked = complaint.duplicateOfId ? await getComplaint(complaint.duplicateOfId) : null;
  const showLinked = Boolean(linked && canViewComplaint(user, linked));

  return (
    <article className="grid gap-6 lg:grid-cols-3">
      {isNew && <ClearDraft />}

      <div className="space-y-6 lg:col-span-2">
        <header>
          <p className="text-xs text-slate-500">Complaint #{complaint.id.slice(-6)} · filed by {complaint.citizen?.name}</p>
          <h1 className="mt-1 text-2xl font-semibold">{complaint.title}</h1>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <StatusBadge status={complaint.status} />
            <PriorityBadge priority={complaint.priority} />
            <FlagBadges complaint={complaint} />
          </div>
        </header>

        <Card>
          <StatusStepper status={complaint.status} />
        </Card>

        {/* next/image inside a client lightbox: click to enlarge */}
        <ImageLightbox src={complaint.imageUrl} alt={`Photo evidence: ${complaint.title}`} />

        <Card>
          <h2 className="mb-2 font-semibold">Description</h2>
          <p className="whitespace-pre-line text-sm text-slate-700">{complaint.description}</p>
          <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <div><dt className="text-slate-500">Category</dt><dd>{CATEGORIES[complaint.category]?.label}</dd></div>
            <div><dt className="text-slate-500">Routed to</dt><dd>{complaint.department}</dd></div>
            <div><dt className="text-slate-500">Location</dt>
              <dd>
                <a className="text-blue-700 underline" target="_blank" rel="noreferrer"
                  href={`https://www.openstreetmap.org/?mlat=${complaint.latitude}&mlon=${complaint.longitude}#map=17/${complaint.latitude}/${complaint.longitude}`}>
                  {complaint.latitude.toFixed(5)}, {complaint.longitude.toFixed(5)}
                </a>
                {complaint.address && <span className="block text-slate-600">{complaint.address}</span>}
              </dd>
            </div>
            <div><dt className="text-slate-500">Filed on</dt><dd>{new Date(complaint.createdAt).toLocaleString("en-IN", { timeZone: TIME_ZONE })}</dd></div>
          </dl>
        </Card>
      </div>

      <aside className="space-y-6">
        {staff && (
          <Card>
            <h2 className="mb-3 font-semibold">Officer action</h2>
            <StatusUpdater id={complaint.id} currentStatus={complaint.status} />
          </Card>
        )}
        <AnalysisReport complaint={complaint} showLinked={showLinked} />
        <Card>
          <h2 className="mb-4 font-semibold">Status history</h2>
          <StatusTimeline updates={record.updates} />
        </Card>
      </aside>
    </article>
  );
}
