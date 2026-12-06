"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

const LABELS: Record<string, string> = { facebook: "Facebook", x: "X", telegram: "Telegram" };

export function ShareButtons({ slug }: { slug: string }) {
  const [links, setLinks] = useState<Record<string, string>>({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    api
      .getShareLinks(slug, window.location.href)
      .then(setLinks)
      .catch(() => undefined);
  }, [slug]);

  const entries = Object.entries(links);
  if (entries.length === 0) return null;

  return (
    <div className="share-row">
      <span className="muted">Share:</span>
      {entries.map(([network, url]) => (
        <a key={network} href={url} target="_blank" rel="noopener noreferrer" className="btn">
          {LABELS[network] ?? network}
        </a>
      ))}
    </div>
  );
}
