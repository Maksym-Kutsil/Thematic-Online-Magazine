"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, type IssueDetail } from "@/lib/api";

export default function IssueDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [issue, setIssue] = useState<IssueDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getIssue(slug)
      .then(setIssue)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load issue"));
  }, [slug]);

  if (error) return <p className="error-text">{error}</p>;
  if (!issue) return <p className="muted">Loading…</p>;

  return (
    <div>
      <h1>{issue.title}</h1>
      {issue.description && <p className="muted">{issue.description}</p>}
      <p className="muted">{issue.totalArticles} article(s) across {issue.rubrics.length} rubric(s)</p>

      {issue.rubrics.map((rubric) => (
        <section key={rubric.title}>
          <h2>
            {rubric.title} <span className="muted">({rubric.articleCount})</span>
          </h2>
          <div className="article-list">
            {rubric.articles.map((article) => (
              <div key={article.id} className="card">
                <h3>
                  <Link href={`/articles/${article.slug}`}>{article.title}</Link>
                </h3>
                {article.excerpt && <p className="muted">{article.excerpt}</p>}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
