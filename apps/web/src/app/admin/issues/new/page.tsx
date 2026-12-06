"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError, type ArticleAdminDto, type CategoryDto } from "@/lib/api";

export default function NewMonthlyIssuePage() {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [articles, setArticles] = useState<ArticleAdminDto[]>([]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [description, setDescription] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [publishNow, setPublishNow] = useState(false);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.listCategories().then(setCategories).catch(() => undefined);
    api.listArticlesAdmin().then(setArticles).catch(() => undefined);
  }, []);

  const articlesByCategory = useMemo(() => {
    const map = new Map<string, ArticleAdminDto[]>();
    for (const article of articles) {
      const list = map.get(article.categoryId) ?? [];
      list.push(article);
      map.set(article.categoryId, list);
    }
    return map;
  }, [articles]);

  function toggle(articleId: string) {
    setSelected((prev) => ({ ...prev, [articleId]: !prev[articleId] }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const sections = categories
      .map((category) => ({
        categoryId: category.id,
        articleIds: (articlesByCategory.get(category.id) ?? [])
          .filter((article) => selected[article.id])
          .map((article) => article.id),
      }))
      .filter((section) => section.articleIds.length > 0);

    if (sections.length === 0) {
      setError("Select at least one article");
      return;
    }

    setSubmitting(true);
    try {
      await api.createMonthlyIssue({
        year,
        month,
        description: description || undefined,
        coverImageUrl: coverImageUrl || undefined,
        publishNow,
        sections,
      });
      router.push("/admin/issues");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create issue");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1>New monthly issue</h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxWidth: 640 }}>
        <div className="share-row">
          <label className="field">
            Year
            <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} required />
          </label>
          <label className="field">
            Month
            <input
              type="number"
              min={1}
              max={12}
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              required
            />
          </label>
        </div>
        <label className="field">
          Description
          <input value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <label className="field">
          Cover image URL
          <input value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} />
        </label>
        <label className="field" style={{ flexDirection: "row", alignItems: "center", gap: "0.5rem" }}>
          <input type="checkbox" checked={publishNow} onChange={(e) => setPublishNow(e.target.checked)} />
          Publish now
        </label>

        <h3>Pick articles per rubric (category)</h3>
        {categories.map((category) => {
          const categoryArticles = articlesByCategory.get(category.id) ?? [];
          if (categoryArticles.length === 0) return null;
          return (
            <div key={category.id} className="card">
              <strong>{category.name}</strong>
              {categoryArticles.map((article) => (
                <div key={article.id}>
                  <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <input
                      type="checkbox"
                      checked={!!selected[article.id]}
                      onChange={() => toggle(article.id)}
                    />
                    {article.title} <span className="muted">({article.status})</span>
                  </label>
                </div>
              ))}
            </div>
          );
        })}

        {error && <p className="error-text">{error}</p>}
        <button type="submit" className="primary" disabled={submitting}>
          {submitting ? "Creating…" : "Create issue"}
        </button>
      </form>
    </div>
  );
}
