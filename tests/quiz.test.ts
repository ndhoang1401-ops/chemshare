import assert from "node:assert/strict";
import test from "node:test";
import { scoreQuizAnswers } from "../src/lib/quiz";

const questions = [
  {
    options: ["A", "B", "C", "D"],
    correctIndex: 1,
    explanation: "B là đáp án đúng.",
  },
  {
    options: ["Có", "Không"],
    correctIndex: 0,
    explanation: null,
  },
];

test("scores a quiz from the same question snapshot and returns explanations", () => {
  assert.deepEqual(scoreQuizAnswers(questions, [1, 1]), {
    score: 1,
    total: 2,
    percentage: 50,
    correctAnswers: [1, 0],
    explanations: [
      { correctIndex: 1, explanation: "B là đáp án đúng." },
      { correctIndex: 0, explanation: null },
    ],
  });
});

test("rejects missing answers and selections outside each question's options", () => {
  assert.equal(scoreQuizAnswers(questions, [1]), null);
  assert.equal(scoreQuizAnswers(questions, [1, 2]), null);
  assert.equal(scoreQuizAnswers(questions, [-1, 0]), null);
});
