// Data Access Layer for authentication & authorization (server only).
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySession } from "./jwt";
import { ROLES } from "./constants";

export async function createSession(user) {
  const token = await signSession({ sub: user.id, role: user.role, department: user.department ?? null });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true, // not readable from JS -> mitigates XSS token theft
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

// `cache` dedupes the lookup within a single request render.
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);
  if (!session?.sub) return null;
  return db.user.findUnique({
    where: { id: session.sub },
    select: { id: true, name: true, email: true, role: true, department: true },
  });
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

// Role-based access control helper.
export async function requireRole(...roles) {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect("/");
  return user;
}

export const isStaff = (user) => user?.role === ROLES.OFFICER || user?.role === ROLES.ADMIN;

// Can this user view a given complaint?
export function canViewComplaint(user, complaint) {
  if (!user) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (user.role === ROLES.OFFICER) return complaint.department === user.department;
  return complaint.userId === user.id;
}
