"use client";

import { useState, useTransition } from "react";
import { Check, CircleHelp, RotateCcw, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  quizAttemptResultSchema,
  quizQuestionsResponseSchema,
  type QuizQuestion,
  type QuizAttemptResult,
} from "@/lib/quiz";

export function DocumentQuiz({ documentId }: { documentId: string }) {
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function loadQuiz() {
    setError(null);
    startTransition(async () => {
      try {
        const response = await fetch(`/api/documents/${documentId}/quiz`);
        const data = quizQuestionsResponseSchema.safeParse(
          await response.json().catch(() => null),
        );
        if (!response.ok || !data.success) {
          setError("Không thể tải bài trắc nghiệm lúc này.");
          return;
        }
        setQuestions(data.data.questions);
        setAnswers(Array(data.data.questions.length).fill(-1));
        setResult(null);
      } catch {
        setError("Không thể kết nối để tải bài trắc nghiệm. Vui lòng thử lại.");
      }
    });
  }

  function submit() {
    setError(null);
    startTransition(async () => {
      try {
        const response = await fetch(`/api/documents/${documentId}/quiz`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers }),
        });
        const data = quizAttemptResultSchema.safeParse(
          await response.json().catch(() => null),
        );
        if (!response.ok || !data.success) {
          setError("Không thể nộp bài. Vui lòng kiểm tra kết nối rồi thử lại.");
          return;
        }
        setResult(data.data);
      } catch {
        setError("Không thể kết nối để nộp bài. Vui lòng thử lại.");
      }
    });
  }

  const allAnswered =
    answers.length > 0 && answers.every((answer) => answer >= 0);

  return (
    <section className="border-line bg-paper-raised overflow-hidden rounded-2xl border">
      <div className="border-line/70 flex items-center gap-3 border-b px-5 py-4 sm:px-6">
        <span className="bg-flame/10 text-flame flex size-10 items-center justify-center rounded-xl">
          <CircleHelp className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-flame text-xs font-semibold tracking-wide uppercase">
            Ôn tập nhanh
          </p>
          <h2 className="font-display mt-0.5 text-lg font-semibold">
            Trắc nghiệm tài liệu
          </h2>
        </div>
        <Sparkles className="text-flame/70 size-4 shrink-0" />
      </div>

      <div className="p-5 sm:p-6">
        {!questions && (
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-ink-soft text-sm">
              Tự kiểm tra mức độ nắm bài qua các câu hỏi ngắn.
            </p>
            <Button
              type="button"
              size="sm"
              disabled={isPending}
              onClick={loadQuiz}
            >
              {isPending ? "Đang tải..." : "Bắt đầu làm bài"}
            </Button>
          </div>
        )}

        {questions?.length === 0 && (
          <p className="text-ink-soft text-sm">
            Chưa có câu hỏi cho tài liệu này. Bộ câu hỏi được bổ sung sau khi
            biên tập viên kiểm tra nội dung.
          </p>
        )}

        {!!questions?.length && !result && (
          <div className="space-y-6">
            {questions.map((question, questionIndex) => (
              <fieldset key={question.id} className="space-y-3">
                <legend className="text-ink text-sm leading-relaxed font-semibold">
                  <span className="text-flame mr-2 font-mono">
                    {questionIndex + 1}.
                  </span>
                  {question.prompt}
                </legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {question.options.map((option, optionIndex) => {
                    const selected = answers[questionIndex] === optionIndex;
                    return (
                      <button
                        key={`${question.id}-${optionIndex}`}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setAnswers((current) =>
                            current.map((answer, index) =>
                              index === questionIndex ? optionIndex : answer,
                            ),
                          )
                        }
                        className={`min-h-11 rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                          selected
                            ? "border-flame bg-flame/10 text-ink"
                            : "border-line bg-paper hover:border-flame/50 text-ink-soft"
                        }`}
                      >
                        <span className="mr-2 inline-flex size-6 items-center justify-center rounded-full border border-current/20 text-xs font-semibold">
                          {String.fromCharCode(65 + optionIndex)}
                        </span>
                        {option}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            <div className="border-line/70 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-ink-soft text-xs">
                Đã trả lời {answers.filter((answer) => answer >= 0).length}/
                {questions.length} câu
              </p>
              <Button
                type="button"
                disabled={!allAnswered || isPending}
                onClick={submit}
              >
                {isPending ? "Đang chấm..." : "Nộp bài"}
              </Button>
            </div>
          </div>
        )}

        {result && questions && (
          <div>
            <div
              className="bg-flame/5 rounded-2xl p-5 text-center"
              role="status"
              aria-live="polite"
            >
              <p className="text-ink-soft text-sm">Kết quả của bạn</p>
              <p className="font-display text-flame mt-1 text-4xl font-semibold">
                {result.score}/{result.total}
              </p>
              <p className="text-ink mt-1 text-sm">
                Đúng {result.percentage}% số câu
              </p>
            </div>
            <div className="mt-5 space-y-4">
              {questions.map((question, index) => {
                const detail = result.explanations[index];
                const correct = answers[index] === result.correctAnswers[index];
                return (
                  <div
                    key={question.id}
                    className="border-line rounded-xl border p-4"
                  >
                    <p className="text-ink flex items-start gap-2 text-sm font-medium">
                      {correct ? (
                        <Check className="text-success mt-0.5 size-4 shrink-0" />
                      ) : (
                        <X className="text-alert mt-0.5 size-4 shrink-0" />
                      )}
                      {question.prompt}
                    </p>
                    <p className="text-ink-soft mt-2 pl-6 text-xs">
                      Đáp án đúng:{" "}
                      {String.fromCharCode(65 + result.correctAnswers[index])}
                    </p>
                    {detail?.explanation && (
                      <p className="text-ink-soft mt-2 pl-6 text-sm leading-relaxed">
                        {detail.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            <Button
              type="button"
              variant="outline"
              className="mt-5"
              onClick={loadQuiz}
            >
              <RotateCcw className="size-4" /> Làm lại
            </Button>
          </div>
        )}

        {error && (
          <p role="alert" className="text-alert mt-4 text-sm">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
