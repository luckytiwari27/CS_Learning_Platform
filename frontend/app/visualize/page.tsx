"use client";
import { useEffect, useRef, useState } from "react";

type Value = null | boolean | number | string
  | { list: Value[] } | { dict: [string, Value][] } | { linked: Value[]; cycle: boolean };
type Step = { line: number; event: string; func: string; vars: Record<string, Value>; out: string };
type Result = { steps: Step[]; error: string | null; output: string };

const SAMPLE = `arr = [5, 2, 4]
for i in range(len(arr) - 1):
    if arr[i] > arr[i + 1]:
        arr[i], arr[i + 1] = arr[i + 1], arr[i]
print(arr)`;

function View({ v }: { v: Value }) {
  if (v === null || typeof v !== "object") return <code>{JSON.stringify(v)}</code>;
  if ("dict" in v) return <span>{v.dict.map(([k, x]) => <span key={k} className="mr-3">{k}: <View v={x} /></span>)}</span>;
  const linked = "linked" in v;
  const items = "linked" in v ? v.linked : v.list;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {items.map((x, k) => (
        <span key={k}>
          <span className="inline-block rounded border px-2"><View v={x} /></span>
          {linked && k < items.length - 1 && " →"}
        </span>
      ))}
      {"linked" in v && v.cycle && " (cycle)"}
    </span>
  );
}

export default function VisualizePage() {
  const [source, setSource] = useState(SAMPLE);
  const [result, setResult] = useState<Result>();
  const [ran, setRan] = useState("");
  const [i, setI] = useState(0);
  const [status, setStatus] = useState("");
  const worker = useRef<Worker | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function stop(message: string) {
    clearTimeout(timer.current);
    worker.current?.terminate();
    worker.current = null;
    setStatus(message);
  }
  useEffect(() => () => stop(""), []);

  function run() {
    setResult(undefined); setI(0); setRan(source); setStatus("Loading Python…");
    const w = (worker.current ??= new Worker("/py-worker.js", { type: "module" }));
    w.onerror = () => stop("Could not load Python. Check your internet connection.");
    w.onmessage = (e) => {
      if (e.data.started) {
        setStatus("Running…");
        timer.current = setTimeout(() => stop("Stopped: the code ran for over 5 seconds."), 5000);
      } else {
        clearTimeout(timer.current);
        setResult(e.data.result);
        setStatus("");
      }
    };
    w.postMessage(source);
  }

  const step = result?.steps[i];

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-3xl font-bold">Python code visualizer</h1>
      <textarea aria-label="Python code" rows={10} spellCheck={false}
        className="panel w-full font-mono" value={source} onChange={(e) => setSource(e.target.value)} />
      <button onClick={run} disabled={status === "Loading Python…" || status === "Running…"}>Visualize</button>
      <p role="status">{status}</p>
      {result?.error && <p role="alert">{result.error}</p>}
      {result && step && (
        <>
          <pre className="panel">{ran.split("\n").map((line, n) => (
            <div key={n} className={n + 1 === step.line ? "bg-amber-600 text-white" : ""}>{n + 1}  {line}</div>
          ))}</pre>
          <div className="flex gap-2">
            <button disabled={i === 0} onClick={() => setI(i - 1)}>Previous</button>
            <button disabled={i === result.steps.length - 1} onClick={() => setI(i + 1)}>Next</button>
            <span>Step {i + 1} of {result.steps.length}</span>
          </div>
          <div className="panel space-y-2">
            <p>{step.event === "return" ? "Returning from" : "About to run a line in"} {step.func}</p>
            {Object.entries(step.vars).map(([name, v]) => <div key={name}><b>{name}</b>: <View v={v} /></div>)}
          </div>
          <pre className="panel">{i === result.steps.length - 1 ? result.output : step.out}</pre>
        </>
      )}
    </main>
  );
}