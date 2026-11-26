"use server";

import { z } from "zod";
import sharp from "sharp";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import { saveUpload } from "@/lib/storage";
import { analyzeComplaint } from "@/lib/analysis";
import { complaintSchema } from "./schemas";

export async function createComplaint(_prev, formData) {
  // Re-check auth inside every Server Action – never trust the client.
  const user = await requireRole(ROLES.CITIZEN);

  const parsed = complaintSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    address: formData.get("address") ?? "",
    latitude: formData.get("latitude"),
    longitude: formData.get("longitude"),
    image: formData.get("image"),
  });
  if (!parsed.success) {
    return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };
  }

  const { image, ...fields } = parsed.data;
  const buffer = Buffer.from(await image.arrayBuffer());

  // Make sure the bytes really are an image (the MIME type can be spoofed).
  try {
    await sharp(buffer).metadata();
  } catch {
    return { ok: false, errors: { image: ["The uploaded file is not a valid image"] } };
  }

  let complaint;
  try {
    const analysis = await analyzeComplaint({ buffer, ...fields });
    const imagePath = await saveUpload(buffer, image.type);

    complaint = await db.complaint.create({
      data: {
        ...fields,
        address: fields.address || null,
        ...analysis,
        imagePath,
        userId: user.id,
        updates: { create: { status: "SUBMITTED", note: "Complaint registered", userId: user.id } },
      },
    });
  } catch (error) {
    console.error("[createComplaint]", error);
    return { ok: false, message: "Something went wrong while saving your complaint. Please try again." };
  }

  revalidatePath("/"); // refresh ISR stats on the home page
  revalidatePath("/complaints");
  redirect(`/complaints/${complaint.id}?new=1`);
}
