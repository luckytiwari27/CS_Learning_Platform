import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { lessons } from "../../../content/lessons";
import SortVisualizer from "../../../features/visualizer/SortVisualizer";
import Quiz from "../../../features/assessments/Quiz";
import { quizzes } from "../../../content/quizzes";
import { code } from "../../../content/code";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return lessons.map((l) => ({ slug: l.slug }));
}

async function LessonView({ params }: Props) {
  const { slug } = await params;
  const index = lessons.findIndex((l) => l.slug === slug);
  if (index === -1) notFound();
  const lesson = lessons[index];
  const next = lessons[index + 1];

  return (
    <>
      <h1 className="text-3xl font-bold">{lesson.title}</h1>
      <p>{lesson.summary}</p>
      <ul className="list-disc pl-5">
        {lesson.points.map((p) => <li key={p}>{p}</li>)}
      </ul>
      <SortVisualizer key={slug} initial={lesson.algorithm} />
      <div className="panel">
        <h2 className="font-bold">Python code</h2>
        <pre><code>{code[slug]}</code></pre>
      </div>
      <Quiz key={`quiz-${slug}`} slug={slug} questions={quizzes[slug] ?? []} />
      {next && <Link href={`/lessons/${next.slug}`} className="underline">Next: {next.title}</Link>}
    </>
  );
}

export default function LessonPage({ params }: Props) {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <Link href="/" className="underline">All lessons</Link>
      <Suspense fallback={<p>Loading lesson…</p>}>
        <LessonView params={params} />
      </Suspense>
    </main>
  );
}