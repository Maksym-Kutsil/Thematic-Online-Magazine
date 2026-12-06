"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

export default function IssuesPage() {
  const [issues, setIssues] = useState<{ title: string; slug: string; coverImageUrl: string | null }[]>([]);

  useEffect(() => {
    api.listIssues().then(setIssues).catch(() => undefined);
  }, []);

  return (
    <div>
      <h1>Special Issues</h1>
      <p className="muted">Curated themed collections, organized by rubric.</p>
      <div className="article-list" style={{ marginTop: "1rem" }}>
        {issues.length === 0 && <p className="muted">No issues published yet.</p>}
        {issues.map((issue) => (
          <div key={issue.slug} className="card">
            <h3>
              <Link href={`/issues/${issue.slug}`}>{issue.title}</Link>
            </h3>
          </div>
        ))}
      </div>
    </div>
  );
}
