"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, type ArticleAdminDto, type ArticleTransitionAction } from "@/lib/api";

const NEXT_ACTIONS: Record<string, ArticleTransitionAction[]> = {
  draft: ["submit-for-review"],
  review: ["publish", "revert-to-draft"],
  published: ["archive"],
  archived: ["revert-to-draft"],
};

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<ArticleAdminDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  function reload() {
    api
      .listArticlesAdmin()
      .then(setArticles)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load articles"));
  }

  useEffect(() => {
    reload();
  }, []);

  async function transition(id: string, action: ArticleTransitionAction) {
    try {
      await api.transitionArticleStatus(id, action);
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Transition failed");
    }
  }

  async function remove(id: string) {
    try {
      await api.deleteArticle(id);
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed");
    }
  }

  return (
    <div>
      <div className="share-row" style={{ justifyContent: "space-between" }}>
        <h1>Articles</h1>
        <Link href="/admin/articles/new" className="btn primary">
          New article
        </Link>
      </div>

      {error && <p className="error-text">{error}</p>}

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left" }}>
            <th>Title</th>
            <th>Category</th>
            <th>Status</th>
            <th>Access</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {articles.map((article) => (
            <tr key={article.id} style={{ borderTop: "1px solid var(--border)" }}>
              <td>
                <Link href={`/admin/articles/${article.id}`}>{article.title}</Link>
              </td>
              <td className="muted">{article.category.name}</td>
              <td>
                <span className="badge">{article.status}</span>
              </td>
              <td className="muted">{article.accessLevel}</td>
              <td>
                <div className="share-row" style={{ flexWrap: "wrap" }}>
                  {(NEXT_ACTIONS[article.status] ?? []).map((action) => (
                    <button key={action} onClick={() => transition(article.id, action)}>
                      {action}
                    </button>
                  ))}
                  <button className="error-text" onClick={() => remove(article.id)}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
