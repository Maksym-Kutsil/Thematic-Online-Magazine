"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError, type CategoryDto, type IssueSummary } from "@/lib/api";

export default function NewArticlePage() {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [issues, setIssues] = useState<IssueSummary[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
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
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.createArticle({
        title,
        slug,
        excerpt: excerpt || undefined,
        body,
        accessLevel,
        categoryId,
        issueId: issueId || undefined,
      });
      router.push("/admin/articles");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create article");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1>New article</h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxWidth: 560 }}>
        <label className="field">
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label className="field">
          Slug
          <input value={slug} onChange={(e) => setSlug(e.target.value)} required />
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
            <option value="" disabled>
              Select category
            </option>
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
          {submitting ? "Creating…" : "Create article"}
        </button>
      </form>
    </div>
  );
}
