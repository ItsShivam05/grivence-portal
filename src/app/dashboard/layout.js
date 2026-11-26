import { requireRole } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import DashboardTabs from "@/features/dashboard/components/DashboardTabs";

// Nested layout shared by /dashboard and /dashboard/flagged.
// Authorization is enforced here on the server (the proxy only does an optimistic check).
export default async function DashboardLayout({ children }) {
  const user = await requireRole(ROLES.OFFICER, ROLES.ADMIN);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Officer dashboard</h1>
        <p className="text-sm text-slate-600">
          {user.role === ROLES.ADMIN ? "All departments (admin)" : user.department}
        </p>
      </div>
      <DashboardTabs />
      {children}
    </div>
  );
}
