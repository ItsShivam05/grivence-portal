// Stores uploaded images on local disk (outside /public, served by a Route Handler).
import "server-only";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");

const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function saveUpload(buffer, mimeType) {
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.${EXT[mimeType] ?? "bin"}`;
  await writeFile(path.join(UPLOAD_DIR, name), buffer);
  return name;
}

export async function readUpload(name) {
  // Prevent path traversal: only allow simple "<uuid>.<ext>" names.
  if (!/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(name)) return null;
  try {
    return await readFile(path.join(UPLOAD_DIR, name));
  } catch {
    return null;
  }
}
