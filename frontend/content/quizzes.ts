export type Question = {
  prompt: string;
  options: string[];
  answer: number; // position of the correct option, starting at 0
  explanation: string;
};

export const quizzes: Record<string, Question[]> = {
  "bubble-sort": [
    {
      prompt: "What is [5, 1, 4, 2] after the first full pass?",
      options: ["1, 2, 4, 5", "1, 4, 2, 5", "1, 5, 4, 2"],
      answer: 1,
      explanation: "5 moves right one swap at a time until it reaches the end.",
    },
    {
      prompt: "What is the best-case time with the early-stop check?",
      options: ["O(n)", "O(n log n)", "O(n²)"],
      answer: 0,
      explanation: "On sorted input, one pass with no swaps ends the sort.",
    },
  ],
  "selection-sort": [
    {
      prompt: "What is [29, 10, 14, 37, 13] after the first pass?",
      options: ["10, 14, 29, 37, 13", "10, 29, 14, 37, 13", "10, 13, 14, 29, 37"],
      answer: 1,
      explanation: "The smallest value, 10, swaps with the first value, 29.",
    },
    {
      prompt: "What is the maximum number of swaps for n values?",
      options: ["n − 1", "n²", "n log n"],
      answer: 0,
      explanation: "Each pass makes at most one swap, and there are n − 1 passes.",
    },
  ],
  "insertion-sort": [
    {
      prompt: "In [7, 3, 5], what is the array after inserting 3?",
      options: ["3, 5, 7", "3, 7, 5", "7, 3, 5"],
      answer: 1,
      explanation: "Only 7 and 3 are processed at this stage.",
    },
    {
      prompt: "Which input does Insertion Sort handle fastest?",
      options: ["Reverse sorted", "Nearly sorted", "Random"],
      answer: 1,
      explanation: "Each value only needs to move a short distance.",
    },
  ],
};