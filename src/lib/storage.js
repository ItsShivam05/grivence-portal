// Complaint photos are stored in Vercel Blob rather than ephemeral function storage.
import "server-only";
import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";

const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function saveUpload(buffer, mimeType) {
  const extension = EXT[mimeType];
  if (!extension) throw new Error(`Unsupported upload type: ${mimeType}`);

  const blob = await put(`${randomUUID()}.${extension}`, buffer, {
    access: "public",
    contentType: mimeType,
  });
  return blob.url;
}
