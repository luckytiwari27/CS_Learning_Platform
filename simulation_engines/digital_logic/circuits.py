"""Deterministic logic circuit evaluation."""
from itertools import product

OPS = {
    "AND": lambda v: int(all(v)),
    "OR": lambda v: int(any(v)),
    "NOT": lambda v: int(not v[0]),
    "NAND": lambda v: int(not all(v)),
    "NOR": lambda v: int(not any(v)),
    "XOR": lambda v: sum(v) % 2,
    "XNOR": lambda v: int(sum(v) % 2 == 0),
}

# name: (inputs, gates in evaluation order, outputs)
CIRCUITS = {op.lower(): (["A", "B"], [("Y", op, ["A", "B"])], ["Y"])
            for op in OPS if op != "NOT"}
CIRCUITS["not"] = (["A"], [("Y", "NOT", ["A"])], ["Y"])
CIRCUITS["half-adder"] = (["A", "B"], [
    ("Sum", "XOR", ["A", "B"]), ("Carry", "AND", ["A", "B"])], ["Sum", "Carry"])
CIRCUITS["full-adder"] = (["A", "B", "Cin"], [
    ("X1", "XOR", ["A", "B"]), ("C1", "AND", ["A", "B"]),
    ("Sum", "XOR", ["X1", "Cin"]), ("C2", "AND", ["X1", "Cin"]),
    ("Carry", "OR", ["C1", "C2"])], ["Sum", "Carry"])


def run(name: str, values: dict[str, int]):
    signals = dict(values)
    depth = {k: 0 for k in values}
    gates = []
    for gate, op, sources in CIRCUITS[name][1]:
        signals[gate] = OPS[op]([signals[s] for s in sources])
        depth[gate] = 1 + max(depth[s] for s in sources)
        gates.append({"name": gate, "op": op, "from": sources,
                      "value": signals[gate], "depth": depth[gate]})
    return signals, gates


def simulate(name: str, inputs: dict[str, int]) -> dict:
    names, _, outputs = CIRCUITS[name]
    values = {k: inputs.get(k, 0) for k in names}
    _, gates = run(name, values)
    table = []
    for row in product([0, 1], repeat=len(names)):
        signals, _ = run(name, dict(zip(names, row)))
        table.append({k: signals[k] for k in names + outputs})
    return {"inputs": values, "gates": gates, "outputs": outputs, "table": table}