"use client";
import { useState } from "react";
import Quiz from "../../features/assessments/Quiz";
import { API } from "../../features/progress/store";

type Step = {
  state: { array: number[]; low: number; high: number };
  highlights: { active: number[] };
  metrics: { comparisons: number };
  explanation_key: string;
};

const TEXT: Record<string, string> = {
  start: "The array is sorted first. The whole range is still possible.",
  check_middle: "Check the middle value of the remaining range.",
  go_right: "The middle was too small, so search the right half.",
  go_left: "The middle was too large, so search the left half.",
  found: "Found the target.",
  not_found: "The range is empty, so the target is not there.",
};

const QUESTIONS = [
  {
    prompt: "What must be true before using binary search?",
    options: ["The array is sorted", "The array has even length", "All values are positive"],
    answer: 0,
    explanation: "Order is what lets you discard half of the range.",
  },
  {
    prompt: "What is the worst-case time?",
    options: ["O(n)", "O(log n)", "O(1)"],
    answer: 1,
    explanation: "Each comparison halves the remaining range.",
  },
];

export default function BinarySearchPage() {
  const [input, setInput] = useState("3, 8, 12, 17, 23, 31, 44");
  const [target, setTarget] = useState("31");
  const [steps, setSteps] = useState<Step[]>([]);
  const [i, setI] = useState(0);
  const [error, setError] = useState("");
  const step = steps[i];

  async function run() {
    setError(""); setSteps([]); setI(0);
    const values = input.split(",").filter((s) => s.trim()).map(Number);
    try {
      const res = await fetch(`${API}/api/v1/simulations/dsa/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ values, target: target.trim() ? Number(target) : null }),
      });
      if (!res.ok) return setError("Use up to 30 whole numbers from -999 to 999.");
      setSteps((await res.json()).steps);
    } catch {
      setError("Cannot reach the API. Is it running?");
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-3xl font-bold">Binary Search</h1>
      <label className="block">Numbers
        <input className="block w-full" value={input} onChange={(e) => setInput(e.target.value)} />
      </label>
      <label className="block">Target
        <input className="block w-full" value={target} onChange={(e) => setTarget(e.target.value)} />
      </label>
      <button onClick={run}>Visualize</button>
      {error && <p role="alert">{error}</p>}
      {step && (
        <div className="panel space-y-3">
          <div className="flex flex-wrap gap-2">
            {step.state.array.map((v, k) => (
              <span key={k} className={`rounded-lg border px-3 py-2 ${
                step.highlights.active.includes(k) ? "bg-amber-600 text-white"
                : k < step.state.low || k > step.state.high ? "opacity-30" : ""}`}>{v}</span>
            ))}
          </div>
          <p aria-live="polite">{TEXT[step.explanation_key]}</p>
          <p>Step {i + 1} of {steps.length}. Comparisons: {step.metrics.comparisons}</p>
          <div className="flex gap-2">
            <button disabled={i === 0} onClick={() => setI(i - 1)}>Previous</button>
            <button disabled={i === steps.length - 1} onClick={() => setI(i + 1)}>Next</button>
          </div>
        </div>
      )}
      <Quiz slug="binary-search" questions={QUESTIONS} />
    </main>
  );
}