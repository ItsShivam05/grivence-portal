// Rule-based text classifier: scores each category by keyword hits.
// Pure function (no imports from server code) so it can be unit tested easily.

const URGENT_WORDS = ["urgent", "danger", "dangerous", "accident", "fire", "injured", "emergency", "collapsed", "electrocution", "live wire", "children", "hospital"];
const LOW_WORDS = ["minor", "small", "suggestion", "request", "cosmetic"];

const normalize = (text) => ` ${text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ")} `;

const countHits = (text, words) =>
  words.reduce((n, w) => (text.includes(` ${w} `) || text.includes(` ${w}s `) ? n + 1 : n), 0);

export function categorize(text, categories) {
  const clean = normalize(text);

  const scored = Object.entries(categories)
    .map(([key, cat]) => ({ key, score: countHits(clean, cat.keywords) }))
    .sort((a, b) => b.score - a.score);

  const best = scored[0];
  const total = scored.reduce((sum, s) => sum + s.score, 0);
  const category = best.score > 0 ? best.key : "OTHER";
  const confidence = total === 0 ? 0 : Math.round((best.score / total) * 100);

  return { category, confidence };
}

export function detectPriority(text) {
  const clean = normalize(text);
  if (countHits(clean, URGENT_WORDS) > 0) return "HIGH";
  if (countHits(clean, LOW_WORDS) > 0) return "LOW";
  return "MEDIUM";
}

// Jaccard similarity of word sets – used for near-duplicate text checks.
export function textSimilarity(a, b) {
  const setA = new Set(normalize(a).trim().split(" ").filter((w) => w.length > 2));
  const setB = new Set(normalize(b).trim().split(" ").filter((w) => w.length > 2));
  if (!setA.size || !setB.size) return 0;
  const intersection = [...setA].filter((w) => setB.has(w)).length;
  return intersection / new Set([...setA, ...setB]).size;
}
