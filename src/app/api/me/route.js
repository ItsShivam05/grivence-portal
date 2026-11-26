import { getCurrentUser } from "@/lib/auth";

// GET /api/me – current session user (or null)
export async function GET() {
  const user = await getCurrentUser();
  return Response.json({ user });
}
