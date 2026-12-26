export type Lesson = {
  slug: string;
  title: string;
  algorithm: "bubble" | "selection" | "insertion";
  summary: string;
  points: string[];
};

export const lessons: Lesson[] = [
  {
    slug: "bubble-sort",
    title: "Bubble Sort",
    algorithm: "bubble",
    summary: "Repeatedly swap neighbours that are in the wrong order.",
    points: [
      "Each pass moves the largest remaining value to the end.",
      "It can stop early if a pass makes no swaps.",
      "Time: O(n) when already sorted, O(n²) in the worst case. Extra space: O(1).",
    ],
  },
  {
    slug: "selection-sort",
    title: "Selection Sort",
    algorithm: "selection",
    summary: "Find the smallest remaining value and put it next.",
    points: [
      "The front of the array holds values in their final positions.",
      "It makes at most n − 1 swaps.",
      "Time: O(n²) in all cases. Extra space: O(1).",
    ],
  },
  {
    slug: "insertion-sort",
    title: "Insertion Sort",
    algorithm: "insertion",
    summary: "Insert each value into the ordered part on its left.",
    points: [
      "It works like arranging playing cards in your hand.",
      "It is fast on small or nearly sorted input.",
      "Time: O(n) when already sorted, O(n²) in the worst case. Extra space: O(1).",
    ],
  },
];