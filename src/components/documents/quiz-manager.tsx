"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function QuizManager({
  documentId,
  initialCount,
}: {
  documentId: string;
  initialCount: number;
}) {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState("");
  const [count, setCount] = useState(initialCount);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isPending, startTransition] = useTransition();

  function addQuestion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    startTransition(async () => {
      try {
        const response = await fetch(
          `/api/documents/${documentId}/quiz/manage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              prompt: question,
              options,
              correctIndex,
              explanation,
            }),
          },
        );
        const data = await response.json().catch(() => null);
        const errorCode =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : null;
        if (!response.ok) {
          setError(
            errorCode === "question_limit"
              ? "Đã đạt giới hạn 30 câu hỏi."
              : "Không lưu được câu hỏi. Hãy kiểm tra nội dung rồi thử lại.",
          );
          return;
        }
        setCount((current) => current + 1);
        setQuestion("");
        setOptions(["", "", "", ""]);
        setCorrectIndex(0);
        setExplanation("");
        setSuccess(
          "Đã thêm câu hỏi. Câu hỏi sẽ hiển thị trong bài trắc nghiệm công khai.",
        );
      } catch {
        setError("Không thể kết nối để lưu câu hỏi. Vui lòng thử lại.");
      }
    });
  }

  function removeAll() {
    if (!window.confirm("Xóa toàn bộ câu hỏi trắc nghiệm của tài liệu này?"))
      return;
    setError("");
    startTransition(async () => {
      try {
        const response = await fetch(
          `/api/documents/${documentId}/quiz/manage`,
          { method: "PUT" },
        );
        if (!response.ok) {
          setError("Không xóa được bộ câu hỏi. Vui lòng thử lại.");
          return;
        }
        setCount(0);
        setSuccess("Đã xóa bộ câu hỏi.");
      } catch {
        setError("Không thể kết nối để xóa câu hỏi. Vui lòng thử lại.");
      }
    });
  }

  return (
    <section className="border-line bg-paper-raised rounded-2xl border p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-flame text-xs font-semibold tracking-wide uppercase">
            Quản lý quiz
          </p>
          <h2 className="font-display mt-1 text-lg font-semibold">
            Câu hỏi trắc nghiệm
          </h2>
          <p className="text-ink-soft mt-1 text-sm">
            {count}/30 câu • nội dung mới công khai ngay sau khi lưu.
          </p>
        </div>
        {count > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={removeAll}
            aria-label="Xóa toàn bộ câu hỏi"
          >
            <Trash2 className="size-4" />
          </Button>
        )}
      </div>
      <form onSubmit={addQuestion} className="mt-5 space-y-4">
        <div>
          <Label htmlFor={`quiz-question-${documentId}`}>Câu hỏi</Label>
          <Textarea
            id={`quiz-question-${documentId}`}
            required
            minLength={5}
            maxLength={1000}
            rows={2}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
        </div>
        <fieldset className="space-y-2">
          <legend className="text-ink mb-2 text-sm font-medium">
            Các lựa chọn (chọn đáp án đúng)
          </legend>
          {options.map((option, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="radio"
                name={`correct-${documentId}`}
                aria-label={`Đánh dấu lựa chọn ${index + 1} là đáp án đúng`}
                checked={correctIndex === index}
                onChange={() => setCorrectIndex(index)}
                className="accent-flame"
              />
              <Input
                required
                aria-label={`Lựa chọn ${index + 1}`}
                maxLength={300}
                value={option}
                onChange={(event) =>
                  setOptions((current) =>
                    current.map((item, i) =>
                      i === index ? event.target.value : item,
                    ),
                  )
                }
              />
            </div>
          ))}
        </fieldset>
        <div>
          <Label htmlFor={`quiz-explanation-${documentId}`}>
            Giải thích (không bắt buộc)
          </Label>
          <Textarea
            id={`quiz-explanation-${documentId}`}
            rows={2}
            maxLength={1000}
            value={explanation}
            onChange={(event) => setExplanation(event.target.value)}
          />
        </div>
        {error && (
          <p role="alert" className="text-alert text-sm">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="text-success text-sm">
            {success}
          </p>
        )}
        <Button type="submit" disabled={isPending || count >= 30}>
          <Plus className="size-4" />{" "}
          {isPending ? "Đang lưu..." : "Thêm câu hỏi"}
        </Button>
      </form>
    </section>
  );
}
