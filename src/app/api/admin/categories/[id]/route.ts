import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity-log";
import { categorySchema } from "@/lib/validators/admin";
import { isThcsCategorySlug, USER_ROLES } from "@/lib/constants";
import { revalidateTag } from "next/cache";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user || session.user.role !== USER_ROLES.ADMIN) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  // Không cho đổi slug qua form sửa — slug đã có thể nằm trong URL đã
  // chia sẻ (vd. /search?category=...); chỉ cho sửa tên/ký hiệu/nhóm.
  const parsed = categorySchema.omit({ slug: true }).partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    if (parsed.data.isPublic === true) {
      const currentCategory = await prisma.category.findUnique({
        where: { id },
        select: { slug: true },
      });
      if (!currentCategory) {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
      }
      if (!isThcsCategorySlug(currentCategory.slug)) {
        return NextResponse.json(
          { error: "outside_thcs_scope" },
          { status: 409 },
        );
      }
    }

    const { category, hiddenDocumentCount } = await prisma.$transaction(
      async (tx) => {
        const category = await tx.category.update({
          where: { id },
          data: parsed.data,
        });
        const hiddenDocuments =
          parsed.data.isPublic === false
            ? await tx.document.updateMany({
                where: { categoryId: id, isPublic: true },
                data: { isPublic: false },
              })
            : null;
        return {
          category,
          hiddenDocumentCount: hiddenDocuments?.count ?? 0,
        };
      }
    );
    await logActivity({
      userId: session.user.id,
      action: "category.update",
      targetType: "category",
      targetId: id,
      metadata: {
        name: category.name,
        isPublic: category.isPublic,
        hiddenDocumentCount,
      },
    });
    revalidateTag("categories", "max");
    revalidateTag("documents", "max");
    return NextResponse.json({ ok: true, category });
  } catch (error) {
    console.error("[api/admin/categories/update]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user || session.user.role !== USER_ROLES.ADMIN) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const { id } = await params;

  try {
    const category = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { documents: true } } },
    });
    if (!category) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    if (category._count.documents > 0) {
      return NextResponse.json(
        { error: "category_in_use", count: category._count.documents },
        { status: 409 },
      );
    }

    await prisma.category.delete({ where: { id } });

    await logActivity({
      userId: session.user.id,
      action: "category.delete",
      targetType: "category",
      targetId: id,
      metadata: { name: category.name },
    });

    revalidateTag("categories", "max");
    revalidateTag("documents", "max");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/admin/categories/delete]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
