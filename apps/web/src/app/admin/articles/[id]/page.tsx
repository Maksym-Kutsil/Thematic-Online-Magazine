"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError, type ArticleAdminDto, type CategoryDto, type IssueSummary } from "@/lib/api";

export default function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [article, setArticle] = useState<ArticleAdminDto | null>(null);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [issues, setIssues] = useState<IssueSummary[]>([]);
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [accessLevel, setAccessLevel] = useState<"free" | "premium">("free");
  const [categoryId, setCategoryId] = useState("");
  const [issueId, setIssueId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.listCategories().then(setCategories).catch(() => undefined);
    api.listIssuesAdmin().then(setIssues).catch(() => undefined);
    api
      .listArticlesAdmin()
      .then((all) => {
        const found = all.find((a) => a.id === id);
        if (!found) {
          setError("Article not found");
          return;
        }
        setArticle(found);
        setTitle(found.title);
        setExcerpt(found.excerpt ?? "");
        setBody(found.body);
        setAccessLevel(found.accessLevel);
        setCategoryId(found.categoryId);
        setIssueId(found.issueId ?? "");
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load article"));
  }, [id]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.updateArticle(id, {
        title,
        excerpt: excerpt || undefined,
        body,
        accessLevel,
        categoryId,
        issueId: issueId || undefined,
      });
      router.push("/admin/articles");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to update article");
    } finally {
      setSubmitting(false);
    }
  }

  if (error && !article) return <p className="error-text">{error}</p>;
  if (!article) return <p className="muted">Loading…</p>;

  return (
    <div>
      <h1>Edit article</h1>
      <p className="muted">
        Slug: {article.slug} — Status: {article.status}
      </p>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxWidth: 560 }}>
        <label className="field">
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label className="field">
          Excerpt
          <input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
        </label>
        <label className="field">
          Body
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} required />
        </label>
        <label className="field">
          Access level
          <select value={accessLevel} onChange={(e) => setAccessLevel(e.target.value as "free" | "premium")}>
            <option value="free">Free</option>
            <option value="premium">Premium</option>
          </select>
        </label>
        <label className="field">
          Category
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Issue (optional)
          <select value={issueId} onChange={(e) => setIssueId(e.target.value)}>
            <option value="">None</option>
            {issues.map((issue) => (
              <option key={issue.id} value={issue.id}>
                {issue.title}
              </option>
            ))}
          </select>
        </label>

        {error && <p className="error-text">{error}</p>}
        <button type="submit" className="primary" disabled={submitting}>
          {submitting ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
