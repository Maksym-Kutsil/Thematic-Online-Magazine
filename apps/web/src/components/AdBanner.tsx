"use client";

import { useEffect, useRef } from "react";
import { api } from "@/lib/api";

interface AdBannerProps {
  ad: { campaignId: string; creativeUrl: string; targetUrl: string };
  sponsorLabel?: string;
  articleId?: string;
}

export function AdBanner({ ad, sponsorLabel, articleId }: AdBannerProps) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    api.trackAdImpression({ campaignId: ad.campaignId, articleId, type: "view" }).catch(() => undefined);
  }, [ad.campaignId, articleId]);

  function handleClick() {
    api.trackAdImpression({ campaignId: ad.campaignId, articleId, type: "click" }).catch(() => undefined);
  }

  return (
    <div className="ad-banner">
      <div className="ad-label">Advertisement</div>
      <a href={ad.targetUrl} target="_blank" rel="noopener noreferrer" onClick={handleClick}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ad.creativeUrl} alt="Sponsored content" style={{ maxWidth: "100%", borderRadius: 6 }} />
      </a>
      {sponsorLabel && <p className="sponsor-label">{sponsorLabel}</p>}
    </div>
  );
}
