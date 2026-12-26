"use client";
import { useEffect, useState } from "react";

type Step = {
  state: { array: number[] };
  highlights: { active: number[]; sorted: number[] };
  metrics: { comparisons: number; swaps: number };
  explanation_key: string;
};

const TEXT: Record<string, string> = {
  start: "This is your input. Press Play or Next.",
  compare_adjacent: "Compare the two highlighted neighbours.",
  swap_adjacent_out_of_order: "The left value was larger, so they swapped.",
  largest_in_place: "This pass has placed one more value in its final position.",
  compare_with_minimum: "Compare the smallest value found so far with the next one.",
  swap_minimum_to_front: "Swap the smallest remaining value into its position.",
  smallest_in_place: "One more value is in its final position.",
  compare_with_left: "Compare the value with its left neighbour.",
  move_left: "The left neighbour is larger, so swap them.",
  prefix_sorted: "The green part is in order, though new values may still be inserted into it.",
  finished: "The array is sorted.",
};
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const btn = "rounded border px-3 py-1 disabled:opacity-40";
const INFO = {
  bubble: "Swaps neighbours that are in the wrong order. Worst case: O(n²).",
  selection: "Picks the smallest remaining value and places it next. Always O(n²) comparisons.",
  insertion: "Inserts each value into the ordered part on its left. Worst case O(n²), sorted input O(n).",
};

export default function SortVisualizer({ initial = "bubble" }: { initial?: keyof typeof INFO }) {
  const [input, setInput] = useState("5, 2, 8, 1, 9, 3");
  const [steps, setSteps] = useState<Step[]>([]);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [delay, setDelay] = useState(600);
  const [error, setError] = useState("");
  const [algorithm, setAlgorithm] = useState<keyof typeof INFO>(initial);
  const last = steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (i >= last) { setPlaying(false); return; }
    const t = setTimeout(() => setI(i + 1), delay);
    return () => clearTimeout(t);
  }, [playing, i, last, delay]);

  async function run() {
    setError(""); setPlaying(false); setSteps([]); setI(0);
    const values = input.split(",").map((s) => s.trim()).filter(Boolean).map(Number);
    try {
      const res = await fetch(`${API}/api/v1/simulations/dsa/sort`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ algorithm, values: values.map((v) => (Number.isNaN(v) ? "x" : v)) }),
      });
      if (!res.ok) throw new Error("Use up to 30 whole numbers from -999 to 999.");
      setSteps((await res.json()).steps);
    } catch (e) {
      setError(e instanceof TypeError ? "Cannot reach the API. Is it running?" : (e as Error).message);
    }
  }

  const step = steps[i];
  const arr = step?.state.array ?? [];
  const min = Math.min(...arr), span = Math.max(...arr) - min || 1;

  return (
    <section className="space-y-4">
      <select aria-label="Algorithm" className="rounded border bg-transparent px-3 py-1" value={algorithm}
        onChange={(e) => { setAlgorithm(e.target.value as keyof typeof INFO); setPlaying(false); setSteps([]); setI(0); }}>
        <option value="bubble">Bubble Sort</option>
        <option value="selection">Selection Sort</option>
        <option value="insertion">Insertion Sort</option>
      </select>
      <p>{INFO[algorithm]}</p>
      <div className="flex gap-2">
        <input aria-label="Numbers, separated by commas" className="flex-1 rounded border bg-transparent px-3 py-1"
          value={input} onChange={(e) => setInput(e.target.value)} />
        <button className={btn} onClick={run}>Visualize</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {step && (
        <>
          <div className="flex h-64 items-end gap-1" aria-hidden="true">
            {arr.map((v, k) => (
              <div key={k} style={{ height: `${10 + (80 * (v - min)) / span}%` }}
                className={`flex-1 rounded-t text-center text-xs text-white transition-all ${
                  step.highlights.active.includes(k) ? "bg-amber-600"
                  : step.highlights.sorted.includes(k) ? "bg-emerald-700" : "bg-slate-500"}`}>
                {v}
              </div>
            ))}
          </div>
          <p aria-live="polite">{TEXT[step.explanation_key]} Array: {arr.join(", ") || "empty"}</p>
          <p>Step {i + 1} of {steps.length}. Comparisons: {step.metrics.comparisons}. Swaps: {step.metrics.swaps}.</p>
          <div className="flex flex-wrap items-center gap-2">
            <button className={btn} disabled={i === 0} onClick={() => { setPlaying(false); setI(i - 1); }}>Previous</button>
            <button className={btn} disabled={i === last} onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play"}</button>
            <button className={btn} disabled={i === last} onClick={() => { setPlaying(false); setI(i + 1); }}>Next</button>
            <button className={btn} onClick={() => { setPlaying(false); setI(0); }}>Reset</button>
            <label>Speed <input type="range" min={100} max={1400} step={100}
              value={1500 - delay} onChange={(e) => setDelay(1500 - Number(e.target.value))} /></label>
          </div>
        </>
      )}
    </section>
  );
}