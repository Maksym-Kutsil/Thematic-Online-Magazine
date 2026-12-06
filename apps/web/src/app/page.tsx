"use client";

import { useEffect, useState } from "react";
import { api, ApiError, type ArticleSummary, type CategoryDto } from "@/lib/api";
import { ArticleCard } from "@/components/ArticleCard";

export default function HomePage() {
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listCategories().then(setCategories).catch(() => undefined);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    api
      .listArticles(activeCategory)
      .then(setArticles)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load articles"))
      .finally(() => setLoading(false));
  }, [activeCategory]);

  return (
    <div>
      <h1>Thematic Online Magazine</h1>
      <p className="muted">Sports, fashion, travel, technology, psychology — articles, polls, and quizzes.</p>

      <div className="share-row" style={{ marginTop: "1rem", flexWrap: "wrap" }}>
        <button className={activeCategory === undefined ? "primary" : ""} onClick={() => setActiveCategory(undefined)}>
          All
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            className={activeCategory === category.slug ? "primary" : ""}
            onClick={() => setActiveCategory(category.slug)}
          >
            {category.name}
          </button>
        ))}
      </div>

      {error && <p className="error-text">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : (
        <div className="article-list">
          {articles.length === 0 && <p className="muted">No published articles yet.</p>}
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
