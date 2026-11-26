import { readUpload } from "@/lib/storage";

const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

// GET /api/uploads/:file – serves uploaded complaint images.
// File names are random UUIDs, so they cannot be guessed or enumerated.
export async function GET(_request, { params }) {
  const { file } = await params;
  const data = await readUpload(file);
  if (!data) return new Response("Not found", { status: 404 });

  return new Response(data, {
    headers: {
      "Content-Type": TYPES[file.split(".").pop().toLowerCase()],
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
