"use client";

import { useEffect, useState } from "react";
import { api, ApiError, type AdCampaignDto, type AdCampaignPlacementValue, type PartnerDto } from "@/lib/api";

export default function AdminAdsPage() {
  const [campaigns, setCampaigns] = useState<AdCampaignDto[]>([]);
  const [partners, setPartners] = useState<PartnerDto[]>([]);
  const [partnerId, setPartnerId] = useState("");
  const [title, setTitle] = useState("");
  const [creativeUrl, setCreativeUrl] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [placement, setPlacement] = useState<AdCampaignPlacementValue>("article_inline");
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function reload() {
    api.listAdCampaignsAdmin().then(setCampaigns).catch(() => undefined);
  }

  useEffect(() => {
    reload();
    api.listPartnersAdmin().then(setPartners).catch(() => undefined);
  }, []);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.createAdCampaign({ partnerId, title, creativeUrl, targetUrl, placement, startDate });
      setTitle("");
      setCreativeUrl("");
      setTargetUrl("");
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create campaign");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(campaign: AdCampaignDto) {
    try {
      await api.updateAdCampaign(campaign.id, { isActive: !campaign.isActive });
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to update campaign");
    }
  }

  async function remove(id: string) {
    try {
      await api.deleteAdCampaign(id);
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to delete campaign");
    }
  }

  return (
    <div>
      <h1>Ad campaigns</h1>
      <p className="muted">
        Creating a campaign publishes a <code>partner-promotion</code> notification (Observer) to subscribers.
      </p>

      <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxWidth: 560 }}>
        <label className="field">
          Partner
          <select value={partnerId} onChange={(e) => setPartnerId(e.target.value)} required>
            <option value="" disabled>
              Select partner
            </option>
            {partners.map((partner) => (
              <option key={partner.id} value={partner.id}>
                {partner.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label className="field">
          Creative URL
          <input value={creativeUrl} onChange={(e) => setCreativeUrl(e.target.value)} required />
        </label>
        <label className="field">
          Target URL
          <input value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} required />
        </label>
        <label className="field">
          Placement
          <select value={placement} onChange={(e) => setPlacement(e.target.value as AdCampaignPlacementValue)}>
            <option value="article_inline">Article inline</option>
            <option value="sidebar">Sidebar</option>
            <option value="sponsor_label">Sponsor label</option>
          </select>
        </label>
        <label className="field">
          Start date
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
        </label>

        {error && <p className="error-text">{error}</p>}
        <button type="submit" className="primary" disabled={submitting || !partnerId}>
          {submitting ? "Creating…" : "Create campaign"}
        </button>
      </form>

      <div className="article-list" style={{ marginTop: "1rem" }}>
        {campaigns.map((campaign) => (
          <div key={campaign.id} className="card">
            <span className={`badge ${campaign.isActive ? "" : "premium"}`}>
              {campaign.isActive ? "Active" : "Inactive"}
            </span>
            <h3>{campaign.title}</h3>
            <p className="muted">
              {campaign.partner?.name ?? "—"} · {campaign.placement}
            </p>
            <div className="share-row">
              <button onClick={() => toggleActive(campaign)}>{campaign.isActive ? "Deactivate" : "Activate"}</button>
              <button onClick={() => remove(campaign.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
