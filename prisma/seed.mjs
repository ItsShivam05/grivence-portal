// Seeds demo accounts: 1 admin, 1 officer per department, 1 citizen.
// Run with: npm run db:seed
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const DEPARTMENTS = [
  ["pwd", "Public Works Department"],
  ["water", "Water Supply & Sewerage Board"],
  ["electricity", "Electricity Department"],
  ["sanitation", "Municipal Sanitation Department"],
  ["police", "Police & Public Safety"],
  ["admin-dept", "General Administration"],
];

async function upsertUser({ email, ...data }) {
  const password = await bcrypt.hash("password123", 10);
  return db.user.upsert({ where: { email }, update: {}, create: { email, password, ...data } });
}

async function main() {
  await upsertUser({ email: "admin@gov.in", name: "Portal Admin", role: "ADMIN" });
  for (const [slug, department] of DEPARTMENTS) {
    await upsertUser({ email: `${slug}@gov.in`, name: `${department} Officer`, role: "OFFICER", department });
  }
  await upsertUser({ email: "citizen@example.com", name: "Demo Citizen", role: "CITIZEN" });
  console.log("Seeded users (password for all: password123)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
