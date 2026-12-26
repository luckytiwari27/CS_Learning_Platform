import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v314.0.5/full/pyodide.mjs";

const TRACER = String.raw`
import sys, io, json, math, types, contextlib

def show(v, depth=0):
    if v is None or isinstance(v, (bool, int, str)): return v
    if isinstance(v, float): return v if math.isfinite(v) else repr(v)
    if depth > 2: return "..."
    if isinstance(v, (list, tuple)): return {"list": [show(x, depth + 1) for x in v[:30]]}
    if isinstance(v, dict): return {"dict": [[str(k), show(x, depth + 1)] for k, x in list(v.items())[:30]]}
    if "next" in getattr(v, "__dict__", {}):
        nodes, seen = [], set()
        while v is not None and id(v) not in seen and len(nodes) < 30:
            seen.add(id(v))
            d = getattr(v, "__dict__", {})
            nodes.append(show(d.get("val", d.get("data", d.get("value"))), depth + 1))
            v = d.get("next")
        return {"linked": nodes, "cycle": id(v) in seen}
    return repr(v)[:80]

steps, out, error = [], io.StringIO(), None

def trace(frame, event, arg):
    if frame.f_code.co_filename != "<user>": return None
    if event in ("line", "return"):
        if len(steps) >= 300: raise RuntimeError("Stopped after 300 steps")
        names = {k: show(v) for k, v in list(frame.f_locals.items())
                 if not k.startswith("__") and not isinstance(v, (types.ModuleType, types.FunctionType, type))}
        steps.append({"line": frame.f_lineno, "event": event, "func": frame.f_code.co_name,
                      "vars": names, "out": out.getvalue()[-2000:]})
    return trace

try:
    with contextlib.redirect_stdout(out):
        code = compile(source, "<user>", "exec")
        sys.settrace(trace)
        exec(code, {"__name__": "__main__"})
except BaseException as e:
    error = f"{type(e).__name__}: {e}"
finally:
    sys.settrace(None)

json.dumps({"steps": steps, "error": error, "output": out.getvalue()[-2000:]})
`;

const ready = loadPyodide();

self.onmessage = async (e) => {
  const py = await ready;
  self.postMessage({ started: true });
  py.globals.set("source", e.data);
  self.postMessage({ result: JSON.parse(py.runPython(TRACER)) });
};