// Shared constants (safe for both server and client).

export const ROLES = Object.freeze({
  CITIZEN: "CITIZEN",
  OFFICER: "OFFICER",
  ADMIN: "ADMIN",
});

export const STATUSES = Object.freeze([
  "SUBMITTED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
]);

export const STATUS_LABELS = Object.freeze({
  SUBMITTED: "Submitted",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  REJECTED: "Rejected",
});

// Category -> department routing table, plus keywords for the categorizer.
export const CATEGORIES = Object.freeze({
  ROADS: {
    label: "Roads & Potholes",
    department: "Public Works Department",
    keywords: ["road", "pothole", "street", "footpath", "pavement", "bridge", "speed breaker", "crack", "highway", "traffic signal"],
  },
  WATER: {
    label: "Water Supply",
    department: "Water Supply & Sewerage Board",
    keywords: ["water", "leak", "pipe", "pipeline", "tap", "supply", "contaminated", "dirty water", "tanker", "flood", "waterlogging"],
  },
  ELECTRICITY: {
    label: "Electricity & Streetlights",
    department: "Electricity Department",
    keywords: ["electricity", "power", "streetlight", "street light", "light", "wire", "transformer", "pole", "outage", "voltage", "electric"],
  },
  SANITATION: {
    label: "Sanitation & Waste",
    department: "Municipal Sanitation Department",
    keywords: ["garbage", "waste", "trash", "dump", "drain", "sewage", "sewer", "smell", "toilet", "dustbin", "litter", "clean"],
  },
  PUBLIC_SAFETY: {
    label: "Public Safety",
    department: "Police & Public Safety",
    keywords: ["unsafe", "theft", "crime", "harassment", "fire", "accident", "encroachment", "stray", "dog", "illegal"],
  },
  OTHER: {
    label: "General",
    department: "General Administration",
    keywords: [],
  },
});

export const DEPARTMENTS = Object.freeze(
  [...new Set(Object.values(CATEGORIES).map((c) => c.department))]
);

// Servers run in UTC, so dates must be formatted in an explicit time zone.
export const TIME_ZONE = "Asia/Kolkata";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // Keep Server Action uploads below Vercel's request limit.
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
