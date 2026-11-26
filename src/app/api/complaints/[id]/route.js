import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser, canViewComplaint, isStaff } from "@/lib/auth";
import { getComplaint, toDTO } from "@/features/complaints/queries";
import { statusUpdateSchema } from "@/features/complaints/schemas";

// GET /api/complaints/:id
export async function GET(_request, { params }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const complaint = await getComplaint(id);
  if (!complaint) return Response.json({ error: "Not found" }, { status: 404 });
  if (!canViewComplaint(user, complaint)) return Response.json({ error: "Forbidden" }, { status: 403 });

  return Response.json({ complaint: toDTO(complaint) });
}

// PATCH /api/complaints/:id  { status, note? }  – officers/admins only
export async function PATCH(request, { params }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!isStaff(user)) return Response.json({ error: "Only officers can update complaints" }, { status: 403 });

  const body = await request.json().catch(() => null);
  const parsed = statusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid data", details: z.flattenError(parsed.error).fieldErrors }, { status: 400 });
  }

  const complaint = await db.complaint.findUnique({ where: { id } });
  if (!complaint) return Response.json({ error: "Not found" }, { status: 404 });
  if (!canViewComplaint(user, complaint)) return Response.json({ error: "Forbidden" }, { status: 403 });

  const { status, note } = parsed.data;
  const updated = await db.complaint.update({
    where: { id },
    data: { status, updates: { create: { status, note, userId: user.id } } },
  });

  revalidatePath("/");
  revalidatePath(`/complaints/${id}`);
  return Response.json({ complaint: toDTO(updated) });
}
