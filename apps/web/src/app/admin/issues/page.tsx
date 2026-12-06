"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, type IssueSummary } from "@/lib/api";

export default function AdminIssuesPage() {
  const [issues, setIssues] = useState<IssueSummary[]>([]);
  const [error, setError] = useState<string | null>(null);

  function reload() {
    api
      .listIssuesAdmin()
      .then(setIssues)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load issues"));
  }

  useEffect(() => {
    reload();
  }, []);

  async function remove(id: string) {
    try {
      await api.deleteIssue(id);
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to delete issue");
    }
  }

  return (
    <div>
      <div className="share-row" style={{ justifyContent: "space-between" }}>
        <h1>Issues</h1>
        <Link href="/admin/issues/new" className="btn primary">
          New monthly issue
        </Link>
      </div>

      {error && <p className="error-text">{error}</p>}

      <div className="article-list" style={{ marginTop: "1rem" }}>
        {issues.map((issue) => (
          <div key={issue.id} className="card">
            <h3>{issue.title}</h3>
            <p className="muted">/{issue.slug}</p>
            {issue.description && <p>{issue.description}</p>}
            <button onClick={() => remove(issue.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
