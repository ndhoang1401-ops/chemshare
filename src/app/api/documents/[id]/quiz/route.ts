import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import {
  quizOptionsSchema,
  scoreQuizAnswers,
  storedQuizQuestionSchema,
} from "@/lib/quiz";

const answerSchema = z.object({
  answers: z.array(z.number().int().min(0).max(5)).max(50),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const document = await prisma.document.findUnique({
    where: { id },
    select: { id: true, status: true, isPublic: true },
  });
  if (!document || document.status !== "APPROVED" || !document.isPublic) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const questions = await prisma.quizQuestion.findMany({
    where: { documentId: id },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, prompt: true, options: true },
  });
  const safeQuestions = questions.map((question) => {
    const options = quizOptionsSchema.safeParse(question.options);
    return options.success
      ? { id: question.id, prompt: question.prompt, options: options.data }
      : null;
  });
  if (safeQuestions.some((question) => question === null)) {
    console.error("[api/documents/quiz] Invalid question options", { id });
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
  const publicQuestions = safeQuestions.filter(
    (question): question is NonNullable<typeof question> => question !== null,
  );

  return NextResponse.json(
    { questions: publicQuestions },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  const limited = rateLimit(
    `quiz:${session?.user?.id ?? getClientIp(request)}`,
    RATE_LIMITS.quizAttempt,
  );
  if (!limited.allowed) {
    return NextResponse.json(
      { error: "rate_limited", retryAfterSeconds: limited.retryAfterSeconds },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSeconds) },
      },
    );
  }

  const { id } = await params;
  const parsed = answerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_answers" }, { status: 400 });
  }

  const document = await prisma.document.findUnique({
    where: { id },
    select: { id: true, status: true, isPublic: true },
  });
  if (!document || document.status !== "APPROVED" || !document.isPublic) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const questions = await prisma.quizQuestion.findMany({
    where: { documentId: id },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { options: true, correctIndex: true, explanation: true },
  });
  if (!questions.length || parsed.data.answers.length !== questions.length) {
    return NextResponse.json(
      { error: "answer_count_mismatch" },
      { status: 400 },
    );
  }

  const validatedQuestions = questions.map((question) => ({
    question,
    parsed: storedQuizQuestionSchema.safeParse(question),
  }));
  if (validatedQuestions.some(({ parsed }) => !parsed.success)) {
    console.error("[api/documents/quiz] Invalid stored question", { id });
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
  const scorableQuestions = validatedQuestions.flatMap(
    ({ question, parsed }) =>
      parsed.success ? [{ ...question, ...parsed.data }] : [],
  );

  const result = scoreQuizAnswers(scorableQuestions, parsed.data.answers);
  if (!result) {
    return NextResponse.json({ error: "invalid_answers" }, { status: 400 });
  }

  if (session?.user) {
    await prisma.quizAttempt.create({
      data: {
        userId: session.user.id,
        documentId: id,
        score: result.score,
        total: result.total,
      },
    });
  }

  return NextResponse.json(result);
}
