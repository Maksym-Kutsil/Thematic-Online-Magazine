"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

const NAV = [
  { href: "/admin", label: "Reports" },
  { href: "/admin/articles", label: "Articles" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/issues", label: "Issues" },
  { href: "/admin/comments", label: "Comments" },
  { href: "/admin/notifications", label: "Notifications" },
  { href: "/admin/partners", label: "Partners" },
  { href: "/admin/ads", label: "Ad campaigns" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  if (loading) return <p className="muted">Loading…</p>;
  if (!user || user.role !== "admin") {
    return <p className="error-text">You must be an admin to view this section.</p>;
  }

  return (
    <div>
      <div className="share-row" style={{ marginBottom: "1rem", flexWrap: "wrap" }}>
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className={pathname === item.href ? "btn primary" : "btn"}>
            {item.label}
          </Link>
        ))}
      </div>
      {children}
    </div>
  );
}
