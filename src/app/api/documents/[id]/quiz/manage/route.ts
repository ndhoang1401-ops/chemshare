import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { USER_ROLES } from "@/lib/constants";

const questionSchema = z
  .object({
    prompt: z.string().trim().min(5).max(1000),
    options: z.array(z.string().trim().min(1).max(300)).min(2).max(6),
    correctIndex: z.number().int().min(0).max(5),
    explanation: z.string().trim().max(1000).optional().or(z.literal("")),
  })
  .refine((value) => value.correctIndex < value.options.length, {
    path: ["correctIndex"],
    message: "Chỉ số đáp án đúng không hợp lệ.",
  });

const reviewerRoles: string[] = [USER_ROLES.ADMIN, USER_ROLES.MODERATOR];

async function authorize(documentId: string) {
  const session = await auth();
  if (!session?.user)
    return {
      error: NextResponse.json({ error: "unauthorized" }, { status: 401 }),
    };
  const document = await prisma.document.findUnique({
    where: { id: documentId },
    select: { id: true, status: true, uploaderId: true },
  });
  if (!document)
    return {
      error: NextResponse.json({ error: "not_found" }, { status: 404 }),
    };
  if (
    document.uploaderId !== session.user.id &&
    !reviewerRoles.includes(session.user.role)
  ) {
    return {
      error: NextResponse.json({ error: "forbidden" }, { status: 403 }),
    };
  }
  return { document };
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const access = await authorize(id);
  if (access.error) return access.error;
  const parsed = questionSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }
  let question;
  try {
    question = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM documents WHERE id = ${id} FOR UPDATE`;
      const count = await tx.quizQuestion.count({ where: { documentId: id } });
      if (count >= 30) return null;
      return tx.quizQuestion.create({
        data: {
          documentId: id,
          prompt: parsed.data.prompt,
          options: parsed.data.options,
          correctIndex: parsed.data.correctIndex,
          explanation: parsed.data.explanation || null,
          sortOrder: count,
        },
        select: { id: true },
      });
    });
  } catch (error) {
    console.error("[api/documents/quiz/manage]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
  if (!question)
    return NextResponse.json({ error: "question_limit" }, { status: 409 });
  return NextResponse.json(
    { ok: true, questionId: question.id },
    { status: 201 },
  );
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const access = await authorize(id);
  if (access.error) return access.error;
  const body = z
    .object({ questionId: z.string().min(1) })
    .safeParse(await request.json().catch(() => null));
  if (!body.success)
    return NextResponse.json({ error: "invalid_question" }, { status: 400 });
  await prisma.quizQuestion.deleteMany({
    where: { id: body.data.questionId, documentId: id },
  });
  return NextResponse.json({ ok: true });
}

export async function PUT(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const access = await authorize(id);
  if (access.error) return access.error;
  await prisma.quizQuestion.deleteMany({ where: { documentId: id } });
  return NextResponse.json({ ok: true });
}
