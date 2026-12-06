"use client";

import { useState } from "react";
import { api, ApiError, type QuizResult } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

interface QuizWidgetProps {
  quiz: {
    id: string;
    title: string;
    questions: { id: string; text: string; options: { id: string; label: string }[] }[];
  };
}

export function QuizWidget({ quiz }: QuizWidgetProps) {
  const { user } = useAuth();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const allAnswered = quiz.questions.every((q) => answers[q.id]);

  async function submit() {
    setError(null);
    setSubmitting(true);
    try {
      const payload = Object.entries(answers).map(([questionId, optionId]) => ({ questionId, optionId }));
      const r = await api.submitQuizAnswers(quiz.id, payload);
      setResult(r);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit answers");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{quiz.title} — your result</h2>
        <p>
          Score: {result.totalScore} (avg {result.averageScore.toFixed(1)} per question)
        </p>
        {result.tier && (
          <p>
            <strong>{result.tier.label}</strong>
            {result.tier.description ? ` — ${result.tier.description}` : ""}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>{quiz.title}</h2>
      {quiz.questions.map((question) => (
        <div key={question.id} style={{ marginBottom: "1rem" }}>
          <p>
            <strong>{question.text}</strong>
          </p>
          {question.options.map((option) => (
            <button
              key={option.id}
              className="quiz-option"
              style={{
                borderColor: answers[question.id] === option.id ? "var(--accent)" : undefined,
              }}
              onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: option.id }))}
            >
              {option.label}
            </button>
          ))}
        </div>
      ))}
      {error && <p className="error-text">{error}</p>}
      {!user && <p className="muted">Log in to take this quiz.</p>}
      <button className="primary" disabled={!allAnswered || submitting || !user} onClick={submit}>
        {submitting ? "Submitting…" : "See my result"}
      </button>
    </div>
  );
}
