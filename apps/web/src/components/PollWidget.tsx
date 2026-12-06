"use client";

import { useState } from "react";
import { api, ApiError, type PollResult } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

interface PollWidgetProps {
  poll: { id: string; question: string; options: { id: string; label: string }[] };
}

export function PollWidget({ poll }: PollWidgetProps) {
  const { user } = useAuth();
  const [result, setResult] = useState<PollResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [voting, setVoting] = useState(false);

  async function vote(optionId: string) {
    setError(null);
    setVoting(true);
    try {
      await api.votePoll(poll.id, optionId);
      const r = await api.getPollResults(poll.id);
      setResult(r);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit vote");
      try {
        setResult(await api.getPollResults(poll.id));
      } catch {
        /* ignore */
      }
    } finally {
      setVoting(false);
    }
  }

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>{poll.question}</h2>
      {!result ? (
        poll.options.map((option) => (
          <button
            key={option.id}
            className="poll-option"
            disabled={voting || !user}
            onClick={() => vote(option.id)}
          >
            {option.label}
          </button>
        ))
      ) : (
        <ul style={{ listStyle: "none" }}>
          {result.options.map((option) => (
            <li key={option.optionId} style={{ marginBottom: "0.4rem" }}>
              {option.label} — {option.votes} vote(s) ({option.percentage}%)
              {option.optionId === result.winningOptionId && " 🏆"}
            </li>
          ))}
        </ul>
      )}
      {!user && !result && <p className="muted">Log in to vote.</p>}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
