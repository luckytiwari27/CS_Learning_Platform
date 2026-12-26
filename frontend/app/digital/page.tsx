"use client";
import { useEffect, useState } from "react";
import { API } from "../../features/progress/store";

type Gate = { name: string; op: string; from: string[]; value: number; depth: number };
type Data = { inputs: Record<string, number>; gates: Gate[]; outputs: string[]; table: Record<string, number>[] };

const NAMES = ["and", "or", "not", "nand", "nor", "xor", "xnor", "half-adder", "full-adder"];

export default function DigitalPage() {
  const [circuit, setCircuit] = useState("and");
  const [inputs, setInputs] = useState<Record<string, number>>({});
  const [data, setData] = useState<Data>();
  const [error, setError] = useState("");

  useEffect(() => {
    let stale = false;
    fetch(`${API}/api/v1/simulations/digital/circuit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ circuit, inputs }),
    })
      .then((res) => { if (!res.ok) throw new Error(); return res.json(); })
      .then((d) => { if (!stale) { setData(d); setError(""); } })
      .catch(() => setError("Cannot reach the API. Is it running?"));
    return () => { stale = true; };
  }, [circuit, inputs]);

  const pos: Record<string, { x: number; y: number; value: number }> = {};
  Object.entries(data?.inputs ?? {}).forEach(([k, v], n) => (pos[k] = { x: 40, y: 40 + n * 80, value: v }));
  data?.gates.forEach((g) => {
    const row = data.gates.filter((o) => o.depth === g.depth).indexOf(g);
    pos[g.name] = { x: 40 + g.depth * 130, y: 40 + row * 100, value: g.value };
  });
  const color = (v: number) => (v ? "#d97706" : "#8a8fa8");

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-3xl font-bold">Digital circuits</h1>
      <select aria-label="Circuit" value={circuit}
        onChange={(e) => { setCircuit(e.target.value); setInputs({}); }}>
        {NAMES.map((n) => <option key={n} value={n}>{n.toUpperCase()}</option>)}
      </select>
      {error && <p role="alert">{error}</p>}
      {data && (
        <>
          <div className="flex gap-2">
            {Object.entries(data.inputs).map(([k, v]) => (
              <button key={k} aria-pressed={!!v} onClick={() => setInputs({ ...data.inputs, [k]: 1 - v })}>
                {k} = {v}
              </button>
            ))}
          </div>
          <svg viewBox="0 0 480 320" className="panel w-full" role="img" aria-label="Circuit diagram">
            {data.gates.map((g) => g.from.map((s, n) => pos[s] && (
              <line key={g.name + s} x1={pos[s].x + 25} y1={pos[s].y} x2={pos[g.name].x - 30}
                y2={pos[g.name].y + (g.from.length > 1 ? n * 20 - 10 : 0)}
                stroke={color(pos[s].value)} strokeWidth="3" />
            )))}
            {Object.entries(pos).map(([name, p]) => (
              <g key={name}>
                <rect x={p.x - 30} y={p.y - 22} width="60" height="44" rx="8" fill={color(p.value)} />
                <text x={p.x} y={p.y - 3} textAnchor="middle" fill="white" fontSize="12">
                  {data.gates.find((g) => g.name === name)?.op ?? name}
                </text>
                <text x={p.x} y={p.y + 14} textAnchor="middle" fill="white" fontSize="12">{name}={p.value}</text>
              </g>
            ))}
          </svg>
          <table className="panel w-full text-center">
            <thead><tr>{Object.keys(data.table[0]).map((k) => <th key={k}>{k}</th>)}</tr></thead>
            <tbody>
              {data.table.map((row, n) => (
                <tr key={n} className={Object.entries(data.inputs).every(([k, v]) => row[k] === v) ? "bg-amber-600 text-white" : ""}>
                  {Object.entries(row).map(([k, v]) => <td key={k}>{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </main>
  );
}