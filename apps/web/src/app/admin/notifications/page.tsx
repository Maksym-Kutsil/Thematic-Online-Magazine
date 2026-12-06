"use client";

import { useEffect, useState } from "react";
import { api, ApiError, type NotificationFeedItem } from "@/lib/api";

export default function AdminNotificationsPage() {
  const [feed, setFeed] = useState<NotificationFeedItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getNotificationFeed()
      .then(setFeed)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load notifications"));
  }, []);

  return (
    <div>
      <h1>Notifications</h1>
      <p className="muted">
        Every channel the Observer notified (in-app feed shown here; an email observer also fires for the
        same events).
      </p>

      {error && <p className="error-text">{error}</p>}
      {feed.length === 0 && !error && <p className="muted">No notifications yet.</p>}

      <div style={{ marginTop: "1rem" }}>
        {feed
          .slice()
          .reverse()
          .map((item, index) => (
            <div key={index} className="comment">
              <p>{item.message}</p>
              <p className="muted">{new Date(item.createdAt).toLocaleString()}</p>
            </div>
          ))}
      </div>
    </div>
  );
}
