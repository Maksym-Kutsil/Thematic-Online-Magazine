"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, type ArticleSummary, type ArticleViewPayload } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { AdBanner } from "@/components/AdBanner";
import { ArticleCard } from "@/components/ArticleCard";
import { CommentSection } from "@/components/CommentSection";
import { PollWidget } from "@/components/PollWidget";
import { QuizWidget } from "@/components/QuizWidget";
import { ShareButtons } from "@/components/ShareButtons";

export default function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { user } = useAuth();
  const [article, setArticle] = useState<ArticleViewPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<ArticleSummary[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setArticle(null);
    setError(null);
    api
      .getArticle(slug)
      .then(setArticle)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load article"));
    // re-fetch whenever auth state changes, so locked/unlocked status stays correct
  }, [slug, user]);

  useEffect(() => {
    api.getRecommendations(slug).then(setRecommendations).catch(() => undefined);
  }, [slug]);

  async function saveToCollection() {
    if (!article) return;
    try {
      const collections = await api.listMyCollections();
      let collectionId = collections[0]?.id;
      if (!collectionId) {
        const created = await api.createCollection("Saved articles");
        collectionId = created.id;
      }
      await api.addToCollection(collectionId, article.id);
      setSavedMessage("Saved to your collection.");
    } catch (err) {
      setSavedMessage(err instanceof ApiError ? err.message : "Could not save article");
    }
  }

  if (error) return <p className="error-text">{error}</p>;
  if (!article) return <p className="muted">Loading…</p>;

  return (
    <article>
      <span className={`badge ${article.accessLevel === "premium" ? "premium" : ""}`}>
        {article.accessLevel === "premium" ? "Premium" : "Free"}
      </span>
      <h1>{article.title}</h1>
      {article.excerpt && <p className="muted">{article.excerpt}</p>}

      {article.ads?.map((ad) => (
        <AdBanner key={ad.campaignId} ad={ad} sponsorLabel={article.sponsorLabel} articleId={article.id} />
      ))}

      {article.locked ? (
        <div className="paywall">
          <p>This is an exclusive, premium-only piece.</p>
          <p className="muted">Subscribe to unlock the full article, including exclusive photos and video.</p>
          <Link href="/subscribe" className="btn primary" style={{ marginTop: "0.75rem" }}>
            Go premium
          </Link>
        </div>
      ) : (
        <>
          {article.kind === "article" && article.body && <p style={{ whiteSpace: "pre-wrap" }}>{article.body}</p>}

          {article.kind === "gallery" && article.media && (
            <div className="article-list">
              {article.media.map((item, i) => (
                <figure key={i}>
                  {item.type === "photo" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.url} alt={item.caption ?? article.title} style={{ maxWidth: "100%" }} />
                  ) : (
                    <video src={item.url} controls style={{ maxWidth: "100%" }} />
                  )}
                  {item.caption && <figcaption className="muted">{item.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}

          {article.kind === "poll" && article.poll && <PollWidget poll={article.poll} />}
          {article.kind === "quiz" && article.quiz && <QuizWidget quiz={article.quiz} />}

          {user && (
            <div style={{ margin: "1rem 0" }}>
              <button onClick={saveToCollection}>Save article</button>
              {savedMessage && <span className="muted"> {savedMessage}</span>}
            </div>
          )}
        </>
      )}

      <ShareButtons slug={slug} />

      {recommendations.length > 0 && (
        <section style={{ marginTop: "2rem" }}>
          <h2>You might also like</h2>
          <div className="article-list">
            {recommendations.map((recommended) => (
              <ArticleCard key={recommended.id} article={recommended} />
            ))}
          </div>
        </section>
      )}

      <CommentSection articleId={article.id} />
    </article>
  );
}
