// Server-side data access for complaints (used by Server Components & Route Handlers).
import "server-only";
import { db } from "@/lib/db";
import { ROLES, STATUSES } from "@/lib/constants";

// Parse JSON columns and pick only the fields the UI needs.
export function toDTO(c) {
  return {
    id: c.id,
    title: c.title,
    description: c.description,
    imageUrl: c.imageUrl,
    latitude: c.latitude,
    longitude: c.longitude,
    address: c.address,
    category: c.category,
    department: c.department,
    priority: c.priority,
    status: c.status,
    isDuplicate: c.isDuplicate,
    duplicateOfId: c.duplicateOfId,
    authenticity: c.authenticity,
    isSuspicious: c.isSuspicious,
    analysisNotes: JSON.parse(c.analysisNotes || "[]"),
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
    citizen: c.user ? { name: c.user.name } : undefined,
  };
}

// Which complaints is this user allowed to list? (role-based scoping)
function scopeFor(user) {
  if (user.role === ROLES.ADMIN) return {};
  if (user.role === ROLES.OFFICER) return { department: user.department };
  return { userId: user.id };
}

export async function listComplaints(user, { status, flagged, q } = {}) {
  const where = { ...scopeFor(user) };
  if (status && STATUSES.includes(status)) where.status = status;
  if (flagged === "true") where.OR = [{ isDuplicate: true }, { isSuspicious: true }];
  if (q) where.title = { contains: q, mode: "insensitive" };

  const rows = await db.complaint.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true } } },
    take: 200,
  });
  return rows.map(toDTO);
}

export async function getComplaint(id) {
  return db.complaint.findUnique({
    where: { id },
    include: {
      user: { select: { name: true } },
      updates: { orderBy: { createdAt: "asc" }, include: { user: { select: { name: true, role: true } } } },
    },
  });
}

export async function getPublicStats() {
  const [total, grouped, flagged] = await Promise.all([
    db.complaint.count(),
    db.complaint.groupBy({ by: ["status"], _count: true }),
    db.complaint.count({ where: { OR: [{ isDuplicate: true }, { isSuspicious: true }] } }),
  ]);
  const byStatus = Object.fromEntries(grouped.map((g) => [g.status, g._count]));
  return { total, resolved: byStatus.RESOLVED ?? 0, inProgress: byStatus.IN_PROGRESS ?? 0, flagged };
}
