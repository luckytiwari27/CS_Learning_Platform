"use client";
import { useState } from "react";
import { API } from "../../features/progress/store";

type Step = { pc: number; instruction: string; explanation: string; registers: number[]; memory: number[] };

const SAMPLE = `LOADI R0 5   # counter
LOADI R1 0   # total
LOADI R2 1
ADD R1 R0    # instruction 3
SUB R0 R2
JNZ R0 3
STORE R1 0
HALT`;

export default function CpuPage() {
  const [source, setSource] = useState(SAMPLE);
  const [steps, setSteps] = useState<Step[]>([]);
  const [i, setI] = useState(0);
  const [error, setError] = useState("");
  const step = steps[i];

  async function run() {
    setSteps([]); setI(0); setError("");
    try {
      const res = await fetch(`${API}/api/v1/simulations/architecture/cpu`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source }),
      });
      const data = await res.json();
      if (!res.ok || data.error) return setError(data.error ?? "The program is too long.");
      setSteps(data.steps);
    } catch {
      setError("Cannot reach the API. Is it running?");
    }
  }

  const cells = (label: string, values: number[]) => (
    <div className="flex flex-wrap gap-2">
      {values.map((v, k) => <div key={k} className="panel text-center">{label}{k}<b className="block">{v}</b></div>)}
    </div>
  );

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-3xl font-bold">CPU simulator</h1>
      <p>Instructions: LOADI, LOAD, STORE, ADD, SUB, JNZ, HALT. Numbering starts at 0.</p>
      <textarea aria-label="Assembly program" rows={9} spellCheck={false} className="panel w-full font-mono"
        value={source} onChange={(e) => setSource(e.target.value)} />
      <button onClick={run}>Run</button>
      {error && <p role="alert">{error}</p>}
      {step && (
        <>
          <div className="flex gap-2">
            <button disabled={i === 0} onClick={() => setI(i - 1)}>Previous</button>
            <button disabled={i === steps.length - 1} onClick={() => setI(i + 1)}>Next</button>
            <span>Step {i + 1} of {steps.length}</span>
          </div>
          <p aria-live="polite"><b>{step.instruction}</b> {step.explanation} Next instruction: {step.pc}</p>
          {cells("R", step.registers)}
          {cells("M", step.memory)}
        </>
      )}
    </main>
  );
}