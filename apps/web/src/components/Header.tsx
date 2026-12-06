"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

export function Header() {
  const { user, logout, loading } = useAuth();

  return (
    <header className="site-header">
      <nav className="container">
        <Link href="/" className="brand">
          Thematic Magazine
        </Link>
        <Link href="/issues">Issues</Link>
        <Link href="/subscribe">Subscribe</Link>
        {!loading && user && <Link href="/profile">Profile</Link>}
        {!loading && user?.role === "admin" && <Link href="/admin">Admin</Link>}
        {!loading && user && (
          <span className="muted">
            {user.displayName} ({user.role})
          </span>
        )}
        {!loading && user ? (
          <button onClick={logout}>Log out</button>
        ) : (
          !loading && (
            <>
              <Link href="/login">Log in</Link>
              <Link href="/register">Register</Link>
            </>
          )
        )}
      </nav>
    </header>
  );
}
