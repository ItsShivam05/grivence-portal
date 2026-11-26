import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CountUp from "@/components/ui/CountUp";
import { getPublicStats } from "@/features/complaints/queries";
import { CATEGORIES } from "@/lib/constants";

// Incremental Static Regeneration: page is static, re-generated at most every 60 s
// (and on-demand via revalidatePath("/") when complaints change).
export const revalidate = 60;

const STEPS = [
  { icon: "📸", title: "Report", text: "Describe the issue, attach a photo and share your location." },
  { icon: "🤖", title: "Analyse", text: "Duplicate & manipulated images are detected and the complaint is categorised." },
  { icon: "🏢", title: "Route", text: "It is automatically sent to the responsible government department." },
  { icon: "✅", title: "Track", text: "Follow every status update until the grievance is resolved." },
];

export default async function HomePage() {
  const stats = await getPublicStats();

  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-gradient-to-br from-blue-800 to-blue-600 px-6 py-14 text-white sm:px-12">
        <h1 className="max-w-2xl text-3xl font-bold sm:text-4xl">Your voice, routed to the right desk.</h1>
        <p className="mt-4 max-w-xl text-blue-100">
          Report potholes, water leaks, broken streetlights, garbage and more. Our system verifies every complaint
          and forwards it to the department that can fix it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/complaints/new" variant="light">File a complaint</Button>
          <Button href="/register" variant="ghost">Create account</Button>
        </div>
      </section>

      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">Statistics</h2>
        <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            ["Complaints filed", stats.total],
            ["In progress", stats.inProgress],
            ["Resolved", stats.resolved],
            ["Flagged as fake/duplicate", stats.flagged],
          ].map(([label, value]) => (
            <Card key={label}>
              <dt className="text-sm text-slate-500">{label}</dt>
              <dd className="text-3xl font-semibold"><CountUp value={value} /></dd>
            </Card>
          ))}
        </dl>
      </section>

      <section aria-labelledby="how-heading">
        <h2 id="how-heading" className="mb-4 text-xl font-semibold">How it works</h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <Card as="li" key={step.title} className="group transition hover:-translate-y-1 hover:shadow-md">
              <p className="text-2xl transition-transform group-hover:scale-125" aria-hidden="true">{step.icon}</p>
              <h3 className="mt-2 font-medium">{i + 1}. {step.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{step.text}</p>
            </Card>
          ))}
        </ol>
      </section>

      <section aria-labelledby="dept-heading">
        <h2 id="dept-heading" className="mb-4 text-xl font-semibold">Departments</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.values(CATEGORIES).map((c) => (
            <li key={c.label} className="rounded-lg border border-slate-200 bg-white p-4 text-sm transition hover:border-blue-300 hover:shadow-sm">
              <span className="font-medium">{c.label}</span>
              <span className="block text-slate-500">{c.department}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
