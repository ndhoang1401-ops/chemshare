import { z } from "zod";

export const quizOptionsSchema = z
  .array(z.string().trim().min(1).max(300))
  .min(2)
  .max(6);

export const storedQuizQuestionSchema = z
  .object({
    options: quizOptionsSchema,
    correctIndex: z.number().int().min(0),
    explanation: z.string().nullable(),
  })
  .refine((question) => question.correctIndex < question.options.length);

export const publicQuizQuestionSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  options: quizOptionsSchema,
});

export const quizQuestionsResponseSchema = z.object({
  questions: z.array(publicQuizQuestionSchema),
});

export const quizAttemptResultSchema = z
  .object({
    score: z.number().int().min(0),
    total: z.number().int().positive(),
    percentage: z.number().int().min(0).max(100),
    correctAnswers: z.array(z.number().int().min(0)),
    explanations: z.array(
      z.object({
        correctIndex: z.number().int().min(0),
        explanation: z.string().nullable(),
      }),
    ),
  })
  .refine(
    (result) =>
      result.score <= result.total &&
      result.correctAnswers.length === result.total &&
      result.explanations.length === result.total,
  );

export type QuizQuestion = z.infer<typeof publicQuizQuestionSchema>;
export type QuizAttemptResult = z.infer<typeof quizAttemptResultSchema>;

export interface ScorableQuizQuestion {
  options: string[];
  correctIndex: number;
  explanation: string | null;
}

export function scoreQuizAnswers(
  questions: ScorableQuizQuestion[],
  answers: number[],
): QuizAttemptResult | null {
  if (
    questions.length === 0 ||
    answers.length !== questions.length ||
    questions.some(
      (question, index) =>
        question.correctIndex < 0 ||
        question.correctIndex >= question.options.length ||
        !Number.isInteger(answers[index]) ||
        answers[index] < 0 ||
        answers[index] >= question.options.length,
    )
  ) {
    return null;
  }

  const correctAnswers = questions.map((question) => question.correctIndex);
  const score = correctAnswers.reduce(
    (total, correctIndex, index) =>
      total + (correctIndex === answers[index] ? 1 : 0),
    0,
  );

  return {
    score,
    total: questions.length,
    percentage: Math.round((score / questions.length) * 100),
    correctAnswers,
    explanations: questions.map(({ correctIndex, explanation }) => ({
      correctIndex,
      explanation,
    })),
  };
}
