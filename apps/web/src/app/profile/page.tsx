"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, type CollectionDetail, type CollectionDto, type SubscriptionDto } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const [subscription, setSubscription] = useState<SubscriptionDto | null>(null);
  const [collections, setCollections] = useState<CollectionDto[]>([]);
  const [details, setDetails] = useState<Record<string, CollectionDetail>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    api.getMySubscription().then(setSubscription).catch(() => undefined);
    api
      .listMyCollections()
      .then(async (list) => {
        setCollections(list);
        const entries = await Promise.all(
          list.map(async (c) => [c.id, await api.getCollection(c.id)] as const),
        );
        setDetails(Object.fromEntries(entries));
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load collections"));
  }, [user]);

  if (loading) return <p className="muted">Loading…</p>;
  if (!user) {
    return (
      <p className="muted">
        <Link href="/login">Log in</Link> to view your profile.
      </p>
    );
  }

  return (
    <div>
      <h1>{user.displayName}</h1>
      <p className="muted">
        {user.email} — role: {user.role}
      </p>

      <h2>Subscription</h2>
      <p>
        {subscription && subscription.plan === "premium" && subscription.status === "active"
          ? "Premium (active)"
          : "Free"}{" "}
        — <Link href="/subscribe">manage</Link>
      </p>

      <h2>My collections</h2>
      {error && <p className="error-text">{error}</p>}
      {collections.length === 0 && <p className="muted">No saved collections yet.</p>}
      {collections.map((collection) => {
        const detail = details[collection.id];
        return (
          <div key={collection.id} className="card">
            <h3>{collection.title}</h3>
            {detail ? (
              detail.articleCount === 0 ? (
                <p className="muted">No articles saved yet.</p>
              ) : (
                <ul>
                  {detail.articles.map((article) => (
                    <li key={article.id}>
                      <Link href={`/articles/${article.slug}`}>{article.title}</Link>
                    </li>
                  ))}
                </ul>
              )
            ) : (
              <p className="muted">Loading…</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
