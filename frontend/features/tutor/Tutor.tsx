"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { API } from "../progress/store";

export default function Tutor() {
  const topic = usePathname();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    setAnswer("Thinking…");
    try {
      const res = await fetch(`${API}/api/v1/tutor`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, question }),
      });
      const data = await res.json();
      setAnswer(res.ok ? data.answer : String(data.detail));
    } catch {
      setAnswer("Cannot reach the tutor.");
    }
  }

  return (
    <details className="panel mx-auto mb-8 max-w-2xl">
      <summary>Ask the AI tutor</summary>
      <form onSubmit={ask} className="mt-3 flex gap-2">
        <input aria-label="Question" required minLength={3} maxLength={500} className="flex-1"
          value={question} onChange={(e) => setQuestion(e.target.value)} />
        <button>Ask</button>
      </form>
      <p aria-live="polite" className="mt-3 whitespace-pre-wrap">{answer}</p>
      <small>AI can be wrong. Don’t enter personal information.</small>
    </details>
  );
}