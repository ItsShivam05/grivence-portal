"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/dashboard", "All complaints"],
  ["/dashboard/flagged", "Flagged for review"],
];

// Tabs that highlight the active nested route.
export default function DashboardTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard sections" className="flex gap-6 border-b border-slate-200 text-sm">
      {TABS.map(([href, label]) => {
        const active = pathname === href;
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={`-mb-px border-b-2 pb-2 transition-colors ${active ? "border-blue-700 font-medium text-blue-800" : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"}`}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
