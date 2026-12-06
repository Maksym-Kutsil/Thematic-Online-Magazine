"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, type SubscriptionDto } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function SubscribePage() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<SubscriptionDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    api
      .getMySubscription()
      .then(setSubscription)
      .catch(() => undefined);
  }, [user]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  async function handleCheckout() {
    setError(null);
    setSubmitting(true);
    try {
      const { subscription: sub } = await api.checkout("premium");
      setSubscription(sub);
      setToast("Payment simulated — your premium subscription is now active!");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Checkout failed");
    } finally {
      setSubmitting(false);
    }
  }

  const isPremium = subscription?.plan === "premium" && subscription.status === "active";

  return (
    <div>
      <h1>Subscription</h1>

      {!user && (
        <p className="muted">
          <Link href="/login">Log in</Link> to subscribe.
        </p>
      )}

      {user && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Current plan</h2>
          <p>{isPremium ? "Premium — ad-free, exclusive content" : "Free — ad-supported"}</p>
          {subscription?.expiresAt && (
            <p className="muted">Renews/expires: {new Date(subscription.expiresAt).toLocaleDateString()}</p>
          )}
        </div>
      )}

      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "1rem" }}>
        <div className="card" style={{ flex: 1, minWidth: 220 }}>
          <h3>Free</h3>
          <p className="muted">Ad-supported access to all free articles.</p>
          <p>
            <strong>$0</strong>
          </p>
        </div>
        <div className="card" style={{ flex: 1, minWidth: 220, borderColor: "var(--accent)" }}>
          <h3>Premium</h3>
          <p className="muted">No ads, exclusive photos/video, partner perks.</p>
          <p>
            <strong>199 UAH/mo</strong> (simulated payment)
          </p>
          {user && (
            <button className="primary" onClick={handleCheckout} disabled={submitting || isPremium}>
              {isPremium ? "Already premium" : submitting ? "Processing…" : "Go premium"}
            </button>
          )}
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
