"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import { loginSchema, registerSchema } from "./schemas";

const homeFor = (user) => (user.role === ROLES.CITIZEN ? "/complaints" : "/dashboard");

// Server Actions used with useActionState: (prevState, formData) => newState
export async function loginAction(_prev, formData) {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };
  }

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  const valid = user && (await bcrypt.compare(parsed.data.password, user.password));
  if (!valid) {
    return { ok: false, message: "Invalid email or password." };
  }

  await createSession(user);
  return { ok: true, redirectTo: homeFor(user) };
}

export async function registerAction(_prev, formData) {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };
  }

  const { name, email, password } = parsed.data;
  const exists = await db.user.findUnique({ where: { email } });
  if (exists) {
    return { ok: false, errors: { email: ["An account with this email already exists"] } };
  }

  // Public sign-up always creates CITIZEN accounts (officers are provisioned by admin/seed).
  let user;
  try {
    user = await db.user.create({
      data: { name, email, password: await bcrypt.hash(password, 10), role: ROLES.CITIZEN },
    });
  } catch (error) {
    if (error.code !== "P2002") throw error; // P2002: unique constraint (registered a moment ago)
    return { ok: false, errors: { email: ["An account with this email already exists"] } };
  }

  await createSession(user);
  return { ok: true, redirectTo: "/complaints" };
}
