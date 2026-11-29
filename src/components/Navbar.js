"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useDraftStore } from "@/features/complaints/store/draftStore";
import { useCurrentUser, useRefreshUser } from "@/features/auth/useCurrentUser";
import { useToast } from "@/context/ToastContext";

function NavLink({ href, exact = false, children }) {
  const pathname = usePathname();
  const active = pathname === href || (!exact && pathname.startsWith(`${href}/`));
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`block rounded-md px-3 py-2 text-sm transition-colors ${active ? "bg-blue-900 text-white" : "text-blue-100 hover:bg-blue-700 hover:text-white"}`}
    >
      {children}
    </Link>
  );
}

export default function Navbar() {
  const { data: user, isLoading } = useCurrentUser();
  const refreshUser = useRefreshUser();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { notify } = useToast();
  const [menuOpen, setMenuOpen] = useState(false); // mobile menu toggle

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    // Don't leak this user's cached data or draft to the next person on this browser.
    queryClient.removeQueries({ queryKey: ["complaints"] });
    useDraftStore.getState().reset();
    await refreshUser();
    notify("Signed out", "info");
    router.push("/");
    router.refresh();
  }

  const isStaff = user && user.role !== "CITIZEN";
  const initials = user?.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  const links = isLoading ? null : user ? (
    <>
      {isStaff ? (
        <NavLink href="/dashboard">Dashboard</NavLink>
      ) : (
        <>
          <NavLink href="/complaints" exact>My Complaints</NavLink>
          <NavLink href="/complaints/new">File Complaint</NavLink>
        </>
      )}
      <div className="flex items-center gap-2 px-3 py-2 sm:py-0">
        <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-xs font-semibold text-white">
          {initials}
        </span>
        <span className="text-sm text-blue-100 sm:hidden lg:inline">
          {user.name} <span className="text-blue-300">· {user.role.toLowerCase()}</span>
        </span>
      </div>
      <button onClick={logout} className="rounded-md bg-white/10 px-3 py-2 text-left text-sm text-white transition-colors hover:bg-white/20">
        Logout
      </button>
    </>
  ) : (
    <>
      <NavLink href="/login">Login</NavLink>
      <NavLink href="/register">Register</NavLink>
    </>
  );

  return (
    <header className="sticky top-0 z-40 bg-blue-800 shadow-md">
      <nav aria-label="Main" className="mx-auto max-w-6xl px-4">
        <div className="flex items-center gap-2 py-3">
          <Link href="/" className="mr-auto text-lg font-semibold text-white">
            🏛️ {process.env.NEXT_PUBLIC_APP_NAME ?? "Grievance Portal"}
          </Link>

          {/* Desktop links */}
          <div className="hidden items-center gap-1 sm:flex">{links}</div>

          {/* Mobile hamburger */}
          <button
            className="rounded-md p-2 text-white hover:bg-white/10 sm:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true" className="text-xl">{menuOpen ? "✕" : "☰"}</span>
          </button>
        </div>

        {menuOpen && (
          // Clicking any link/button inside closes the menu
          <div id="mobile-menu" onClick={() => setMenuOpen(false)} className="flex animate-fade-in flex-col gap-1 border-t border-white/10 py-3 sm:hidden">
            {links}
          </div>
        )}
      </nav>
    </header>
  );
}
