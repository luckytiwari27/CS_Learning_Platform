"use client";
import { useEffect, useState } from "react";
import { getProgress, type Score } from "./store";

export default function ProgressBadge({ slug }: { slug: string }) {
  const [score, setScore] = useState<Score>();
  useEffect(() => {
    getProgress().then((all) => setScore(all[slug]));
  }, [slug]);

  return (
    <span className="block text-sm">
      {score ? `Best score: ${score.best} of ${score.total}` : "Quiz not completed"}
    </span>
  );
}