export type Score = { best: number; total: number };

export const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const KEY = "cs-progress";

function local(): Record<string, Score> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

async function request(path: string, init: RequestInit = {}) {
  const res = await fetch(`${API}/api/v1${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("cs-token")}`,
    },
  });
  if (res.status === 401) localStorage.removeItem("cs-token");
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export async function getProgress(): Promise<Record<string, Score>> {
  if (!localStorage.getItem("cs-token")) return local();
  try {
    return await request("/progress");
  } catch {
    return {};
  }
}

export async function saveScore(slug: string, score: number, total: number) {
  try {
    if (localStorage.getItem("cs-token")) {
      await request(`/progress/${slug}`, { method: "PUT", body: JSON.stringify({ score, total }) });
    } else {
      const all = local();
      all[slug] = { best: Math.max(score, all[slug]?.best ?? 0), total };
      localStorage.setItem(KEY, JSON.stringify(all));
    }
  } catch (e) {
    console.error("Score not saved", e);
  }
}