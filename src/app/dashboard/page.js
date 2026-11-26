import { Suspense } from "react";
import DashboardView from "@/features/dashboard/components/DashboardView";
import { Spinner } from "@/components/ui/States";

export const metadata = { title: "Dashboard" };

// Client-side rendering: the table is fetched & cached in the browser with React Query.
export default function DashboardPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <DashboardView />
    </Suspense>
  );
}
