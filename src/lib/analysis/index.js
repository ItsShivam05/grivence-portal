// Orchestrates all "AI" checks for a new complaint.
import "server-only";
import { db } from "@/lib/db";
import { CATEGORIES } from "@/lib/constants";
import { categorize, detectPriority, textSimilarity } from "./categorize";
import { perceptualHash, sha256, checkAuthenticity } from "./image";
import { distanceMeters, hammingDistance } from "./geo";

const NEAR_IDENTICAL = 6; // max Hamming distance for "same photo"
const SIMILAR_IMAGE = 14; // max Hamming distance for "similar scene"
const NEARBY_METERS = 150;
const FAR_METERS = 1000;

export async function analyzeComplaint({ buffer, title, description, latitude, longitude }) {
  const text = `${title} ${description}`;
  const { category, confidence } = categorize(text, CATEGORIES);
  const priority = detectPriority(text);
  const department = CATEGORIES[category].department;

  const [imageHash, auth] = await Promise.all([perceptualHash(buffer), checkAuthenticity(buffer)]);
  const fileHash = sha256(buffer);

  const notes = [
    `Categorised as "${CATEGORIES[category].label}" (${confidence}% keyword confidence) and routed to ${department}.`,
    ...auth.notes,
  ];
  let authenticity = auth.score;
  let suspicious = auth.tampered;
  let isDuplicate = false;
  let duplicateOfId = null;

  // Compare against recent open complaints (small-scale linear scan is fine here).
  const since = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const existing = await db.complaint.findMany({
    where: { createdAt: { gte: since }, status: { not: "REJECTED" } },
    select: { id: true, title: true, description: true, imageHash: true, fileHash: true, latitude: true, longitude: true, category: true },
  });

  for (const c of existing) {
    const distance = distanceMeters(latitude, longitude, c.latitude, c.longitude);
    const hamming = c.fileHash === fileHash ? 0 : hammingDistance(imageHash, c.imageHash);

    if (hamming <= NEAR_IDENTICAL) {
      if (distance > FAR_METERS) {
        // Same photo, very different place -> strong fake-complaint signal.
        authenticity = Math.max(0, authenticity - 40);
        suspicious = true;
        notes.push(`This photo was already used in complaint #${c.id.slice(-6)} for a location ${(distance / 1000).toFixed(1)} km away.`);
      } else {
        notes.push(`Same image as existing complaint #${c.id.slice(-6)} – marked as duplicate.`);
      }
      isDuplicate = true;
      duplicateOfId ??= c.id;
      continue;
    }

    const similarText = textSimilarity(text, `${c.title} ${c.description}`) > 0.5;
    if (distance <= NEARBY_METERS && c.category === category && (hamming <= SIMILAR_IMAGE || similarText)) {
      notes.push(`Similar ${CATEGORIES[category].label.toLowerCase()} complaint #${c.id.slice(-6)} exists ${Math.round(distance)} m away – likely the same issue.`);
      isDuplicate = true;
      duplicateOfId ??= c.id;
    }
  }

  return {
    category,
    department,
    priority,
    imageHash,
    fileHash,
    isDuplicate,
    duplicateOfId,
    authenticity,
    isSuspicious: suspicious || authenticity < 60,
    analysisNotes: JSON.stringify(notes),
  };
}
