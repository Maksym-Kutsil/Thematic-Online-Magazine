"use client";

import { useEffect, useState } from "react";
import { api, ApiError, type CommentDto } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export function CommentSection({ articleId }: { articleId: string }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<CommentDto[]>([]);
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function reload() {
    api.listComments(articleId).then(setComments).catch(() => undefined);
  }

  useEffect(reload, [articleId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const created = await api.postComment({ articleId, body });
      setBody("");
      if (created.status === "approved") {
        setNotice("Comment posted.");
      } else {
        setNotice(`Comment submitted — status: ${created.status} (not shown publicly yet).`);
      }
      reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not post comment");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h2>Comments ({comments.length})</h2>
      {user ? (
        <form onSubmit={handleSubmit}>
          <div className="field">
            <textarea
              placeholder="Share your thoughts…"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
            />
          </div>
          {error && <p className="error-text">{error}</p>}
          {notice && <p className="muted">{notice}</p>}
          <button type="submit" disabled={submitting}>
            {submitting ? "Posting…" : "Post comment"}
          </button>
        </form>
      ) : (
        <p className="muted">Log in to leave a comment.</p>
      )}

      {comments.map((comment) => (
        <div key={comment.id} className="comment">
          <p>{comment.body}</p>
          <p className="muted">{new Date(comment.createdAt).toLocaleString()}</p>
        </div>
      ))}
    </section>
  );
}
