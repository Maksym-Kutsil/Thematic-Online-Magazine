"use client";

import { useEffect, useState } from "react";
import { api, ApiError, type AdminReport } from "@/lib/api";

export default function AdminReportsPage() {
  const [report, setReport] = useState<AdminReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getAdminReports()
      .then(setReport)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load reports"));
  }, []);

  if (error) return <p className="error-text">{error}</p>;
  if (!report) return <p className="muted">Loading…</p>;

  return (
    <div>
      <h1>Reports</h1>
      <div className="article-list">
        <div className="card">
          <h3>Users</h3>
          <p>Total: {report.users.total}</p>
          {Object.entries(report.users.byRole).map(([role, count]) => (
            <p key={role} className="muted">
              {role}: {count}
            </p>
          ))}
        </div>

        <div className="card">
          <h3>Articles</h3>
          <p>Total: {report.articles.total}</p>
          {Object.entries(report.articles.byStatus).map(([status, count]) => (
            <p key={status} className="muted">
              {status}: {count}
            </p>
          ))}
        </div>

        <div className="card">
          <h3>Comments</h3>
          <p>Total: {report.comments.total}</p>
          {Object.entries(report.comments.byStatus).map(([status, count]) => (
            <p key={status} className="muted">
              {status}: {count}
            </p>
          ))}
        </div>

        <div className="card">
          <h3>Subscriptions</h3>
          <p>Active premium: {report.subscriptions.activePremium}</p>
          <p className="muted">Total revenue: {report.subscriptions.totalRevenue} UAH</p>
        </div>

        <div className="card">
          <h3>Ad impressions</h3>
          <p>Views: {report.adImpressions.views}</p>
          <p className="muted">Clicks: {report.adImpressions.clicks}</p>
        </div>
      </div>
    </div>
  );
}
