"use server";

import { z } from "zod";
import sharp from "sharp";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { ACCEPTED_IMAGE_TYPES, ROLES } from "@/lib/constants";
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

  // Make sure the bytes really are an accepted image (the MIME type can be spoofed).
  let mimeType;
  try {
    mimeType = `image/${(await sharp(buffer).metadata()).format}`;
  } catch {
    mimeType = null;
  }
  if (!ACCEPTED_IMAGE_TYPES.includes(mimeType)) {
    return { ok: false, errors: { image: ["The uploaded file is not a valid JPEG, PNG or WebP image"] } };
  }

  let complaint;
  try {
    const analysis = await analyzeComplaint({ buffer, ...fields });
    const imageUrl = await saveUpload(buffer, mimeType);

    complaint = await db.complaint.create({
      data: {
        ...fields,
        address: fields.address || null,
        ...analysis,
        imageUrl,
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
