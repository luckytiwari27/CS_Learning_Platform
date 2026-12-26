"use client";
import { useState } from "react";
import type { Question } from "../../content/quizzes";
import { saveScore } from "../progress/store";

export default function Quiz({ slug, questions }: { slug: string; questions: Question[] }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const answered = Object.keys(picked).length;
  const score = questions.filter((q, n) => picked[n] === q.answer).length;

  function choose(n: number, k: number) {
    const next = { ...picked, [n]: k };
    setPicked(next);
    if (Object.keys(next).length === questions.length) {
      const finalScore = questions.filter((q, m) => next[m] === q.answer).length;
      saveScore(slug, finalScore, questions.length);
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold">Check your understanding</h2>
      {questions.map((q, n) => (
        <fieldset key={q.prompt} className="space-y-1">
          <legend className="font-bold">{q.prompt}</legend>
          {q.options.map((option, k) => (
            <label key={option} className="block">
              <input type="radio" name={q.prompt} className="mr-2"
                checked={picked[n] === k} disabled={n in picked}
                onChange={() => choose(n, k)} />
              {option}
            </label>
          ))}
          {n in picked && (
            <p role="status">
              {picked[n] === q.answer ? "Correct. " : `Not quite. Answer: ${q.options[q.answer]}. `}
              {q.explanation}
            </p>
          )}
        </fieldset>
      ))}
      {answered === questions.length && (
        <p className="font-bold">Score: {score} of {questions.length}</p>
      )}
      <button className="rounded border px-3 py-1" onClick={() => setPicked({})}>Try again</button>
    </section>
  );
}