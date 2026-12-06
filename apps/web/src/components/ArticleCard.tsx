import Link from "next/link";
import type { ArticleSummary } from "@/lib/api";

export function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <article className="card article-card">
      <span className={`badge ${article.accessLevel === "premium" ? "premium" : ""}`}>
        {article.accessLevel === "premium" ? "Premium" : "Free"}
      </span>{" "}
      <span className="badge">{article.category.name}</span>
      <h3>
        <Link href={`/articles/${article.slug}`}>{article.title}</Link>
      </h3>
      {article.excerpt && <p className="muted">{article.excerpt}</p>}
      <p className="muted">{article.viewsCount} views</p>
    </article>
  );
}
