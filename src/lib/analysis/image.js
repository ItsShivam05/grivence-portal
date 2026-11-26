// Image analysis using `sharp`: perceptual hashing + simple tamper heuristics.
import "server-only";
import sharp from "sharp";
import { createHash } from "node:crypto";

export const sha256 = (buffer) => createHash("sha256").update(buffer).digest("hex");

/**
 * dHash (difference hash): shrink to 9x8 greyscale and compare neighbours.
 * Visually similar images (resized, recompressed) produce hashes with a small
 * Hamming distance, which lets us catch re-uploaded photos.
 */
export async function perceptualHash(buffer) {
  const data = await sharp(buffer)
    .rotate()
    .grayscale()
    .resize(9, 8, { fit: "fill" })
    .raw()
    .toBuffer();

  let bits = 0n;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const left = data[row * 9 + col];
      const right = data[row * 9 + col + 1];
      bits = (bits << 1n) | (left > right ? 1n : 0n);
    }
  }
  return bits.toString(16).padStart(16, "0");
}

const EDITOR_PATTERN = /(photoshop|gimp|lightroom|snapseed|picsart|canva|pixlr|affinity|paint\.net|facetune|meitu)/i;

/**
 * Error Level Analysis (ELA): re-save the JPEG at a known quality and measure
 * how much each region changes. Edited/pasted regions often recompress
 * differently from the rest of the photo. Returns how strongly the most
 * "different" block stands out from typical blocks (calibrated: natural
 * photos ≈ 1–1.8, spliced test images ≈ 2.5+).
 */
export async function errorLevelRatio(buffer) {
  // Compare the original pixels with a single re-save at a known quality.
  // (No resizing – that would destroy the compression traces we're looking for.)
  const resaved = await sharp(buffer).jpeg({ quality: 90 }).toBuffer();

  const a = await sharp(buffer).grayscale().raw().toBuffer({ resolveWithObject: true });
  const b = await sharp(resaved).grayscale().raw().toBuffer();
  const { width, height } = a.info;

  const GRID = 16;
  const blockW = Math.floor(width / GRID);
  const blockH = Math.floor(height / GRID);
  if (blockW < 4 || blockH < 4) return 1;

  const blockMeans = [];
  for (let gy = 0; gy < GRID; gy++) {
    for (let gx = 0; gx < GRID; gx++) {
      let sum = 0;
      for (let y = gy * blockH; y < (gy + 1) * blockH; y++) {
        for (let x = gx * blockW; x < (gx + 1) * blockW; x++) {
          const i = y * width + x;
          sum += Math.abs(a.data[i] - b[i]);
        }
      }
      blockMeans.push(sum / (blockW * blockH));
    }
  }
  // Outlier ratio: how much the worst block stands out from the "normal" (90th pct) blocks.
  const sorted = [...blockMeans].sort((p, q) => p - q);
  const p90 = sorted[Math.floor(sorted.length * 0.9)];
  const max = sorted[sorted.length - 1];
  return max / (p90 + 0.05);
}

/**
 * Returns { score (0-100), tampered, notes[] }.
 * Lower score = less trustworthy; `tampered` = a concrete editing signal was found.
 */
export async function checkAuthenticity(buffer) {
  const notes = [];
  let score = 100;
  let tampered = false;

  const meta = await sharp(buffer).metadata();

  if ((meta.width ?? 0) < 200 || (meta.height ?? 0) < 200) {
    score -= 15;
    notes.push("Very low resolution image – evidence may be unreliable.");
  }

  const exifText = meta.exif ? meta.exif.toString("latin1") : "";
  const editor = exifText.match(EDITOR_PATTERN);
  if (editor) {
    score -= 40;
    tampered = true;
    notes.push(`Image metadata shows it was processed with editing software (${editor[1]}).`);
  }

  if (!meta.exif) {
    score -= 10;
    notes.push("No camera metadata found – image may be a screenshot, downloaded or re-saved.");
  }

  if (meta.format === "jpeg") {
    const ratio = await errorLevelRatio(buffer);
    if (ratio > 2.2) {
      score -= 30;
      tampered = true;
      notes.push(`Inconsistent compression detected in part of the image (ELA ratio ${ratio.toFixed(1)}) – possible editing.`);
    }
  } else if (meta.format === "png") {
    notes.push("PNG format – typical of screenshots rather than camera photos.");
    score -= 5;
  }

  return { score: Math.max(0, score), tampered, notes };
}
