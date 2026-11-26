import { getCurrentUser } from "@/lib/auth";
import { listComplaints } from "@/features/complaints/queries";

// GET /api/complaints?status=&flagged=true&q=
// Results are scoped by role: citizens see their own, officers their department, admins all.
export async function GET(request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = request.nextUrl;
  const complaints = await listComplaints(user, {
    status: searchParams.get("status") ?? undefined,
    flagged: searchParams.get("flagged") ?? undefined,
    q: searchParams.get("q")?.slice(0, 100) ?? undefined,
  });

  return Response.json({ complaints });
}
