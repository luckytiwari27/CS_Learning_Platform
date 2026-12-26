import Link from "next/link";
import { lessons } from "../content/lessons";
import ProgressBadge from "../features/progress/ProgressBadge";

const algorithms = [
  ...lessons.map((l) => ({ ...l, href: `/lessons/${l.slug}` })),
  { slug: "binary-search", title: "Binary Search", href: "/binary-search",
    summary: "Halve a sorted range until you find the target." },
];

const tools = [
  { href: "/visualize", title: "Code visualizer", summary: "Watch your Python run line by line." },
  { href: "/digital", title: "Logic circuits", summary: "Flip inputs and see signals flow." },
  { href: "/cpu", title: "CPU simulator", summary: "Step through simple assembly." },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl space-y-8 p-6">
      <header className="hero">
        <h1 className="font-extrabold">See Computer Science in Motion.</h1>
        <p className="mt-2">Step through algorithms, build intuition and test yourself.</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Algorithms</h2>
        <div className="grid-cards">
          {algorithms.map((l) => (
            <Link key={l.slug} href={l.href} className="card">
              <span className="text-lg font-bold">{l.title}</span>
              <span className="muted">{l.summary}</span>
              <ProgressBadge slug={l.slug} />
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Explore</h2>
        <div className="grid-cards">
          {tools.map((t) => (
            <Link key={t.href} href={t.href} className="card">
              <span className="text-lg font-bold">{t.title}</span>
              <span className="muted">{t.summary}</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}