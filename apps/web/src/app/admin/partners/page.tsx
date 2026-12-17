"use client";

import { useEffect, useState } from "react";
import { api, ApiError, type PartnerDto } from "@/lib/api";

export default function AdminPartnersPage() {
  const [partners, setPartners] = useState<PartnerDto[]>([]);
  const [name, setName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function reload() {
    api.listPartnersAdmin().then(setPartners).catch(() => undefined);
  }

  useEffect(() => {
    reload();
  }, []);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.createPartner({
        name,
        websiteUrl: websiteUrl || undefined,
        logoUrl: logoUrl || undefined,
        description: description || undefined,
      });
      setName("");
      setWebsiteUrl("");
      setLogoUrl("");
      setDescription("");
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create partner");
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await api.deletePartner(id);
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to delete partner");
    }
  }

  return (
    <div>
      <h1>Partners</h1>
      <p className="muted">Brands behind the sponsored content and ad campaigns shown in articles.</p>

      <form onSubmit={handleCreate} className="share-row" style={{ flexWrap: "wrap", alignItems: "flex-end" }}>
        <label className="field">
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="field">
          Website URL
          <input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} />
        </label>
        <label className="field">
          Logo URL
          <input value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} />
        </label>
        <label className="field">
          Description
          <input value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <button type="submit" className="primary" disabled={submitting}>
          {submitting ? "Adding…" : "Add partner"}
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}

      <div className="article-list" style={{ marginTop: "1rem" }}>
        {partners.map((partner) => (
          <div key={partner.id} className="card">
            <h3>{partner.name}</h3>
            {partner.websiteUrl && <p className="muted">{partner.websiteUrl}</p>}
            {partner.description && <p>{partner.description}</p>}
            <button onClick={() => remove(partner.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
