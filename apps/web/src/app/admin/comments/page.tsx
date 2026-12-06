"use client";

import { useEffect, useState } from "react";
import { api, ApiError, type CommentModerationDto } from "@/lib/api";

const STATUSES = ["pending", "approved", "rejected", "spam"];

export default function AdminCommentsPage() {
  const [comments, setComments] = useState<CommentModerationDto[]>([]);
  const [filter, setFilter] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  function reload(status: string) {
    api
      .listCommentsModeration(status || undefined)
      .then(setComments)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load comments"));
  }

  useEffect(() => {
    reload(filter);
  }, [filter]);

  async function setStatus(id: string, status: string) {
    try {
      await api.moderateComment(id, status);
      reload(filter);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to update comment");
    }
  }

  async function remove(id: string) {
    try {
      await api.deleteComment(id);
      reload(filter);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to delete comment");
    }
  }

  return (
    <div>
      <h1>Comment moderation</h1>

      <label className="field" style={{ maxWidth: 220 }}>
        Filter by status
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>

      {error && <p className="error-text">{error}</p>}

      <div style={{ marginTop: "1rem" }}>
        {comments.length === 0 && <p className="muted">No comments found.</p>}
        {comments.map((comment) => (
          <div key={comment.id} className="comment">
            <p className="muted">
              On <strong>{comment.articleTitle}</strong> — status: {comment.status}
            </p>
            <p>{comment.body}</p>
            <div className="share-row" style={{ flexWrap: "wrap" }}>
              {STATUSES.filter((status) => status !== comment.status).map((status) => (
                <button key={status} onClick={() => setStatus(comment.id, status)}>
                  Mark {status}
                </button>
              ))}
              <button className="error-text" onClick={() => remove(comment.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
