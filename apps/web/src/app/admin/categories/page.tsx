"use client";

import { useEffect, useState } from "react";
import { api, ApiError, type CategoryDto } from "@/lib/api";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function reload() {
    api.listCategories().then(setCategories).catch(() => undefined);
  }

  useEffect(() => {
    reload();
  }, []);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.createCategory({ name, slug, description: description || undefined });
      setName("");
      setSlug("");
      setDescription("");
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create category");
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await api.deleteCategory(id);
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to delete category");
    }
  }

  return (
    <div>
      <h1>Categories</h1>

      <form onSubmit={handleCreate} className="share-row" style={{ flexWrap: "wrap", alignItems: "flex-end" }}>
        <label className="field">
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="field">
          Slug
          <input value={slug} onChange={(e) => setSlug(e.target.value)} required />
        </label>
        <label className="field">
          Description
          <input value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <button type="submit" className="primary" disabled={submitting}>
          {submitting ? "Adding…" : "Add category"}
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}

      <div className="article-list" style={{ marginTop: "1rem" }}>
        {categories.map((category) => (
          <div key={category.id} className="card">
            <h3>{category.name}</h3>
            <p className="muted">/{category.slug}</p>
            {category.description && <p>{category.description}</p>}
            <button onClick={() => remove(category.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
