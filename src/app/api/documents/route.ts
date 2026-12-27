import { createHash, randomBytes } from "node:crypto";
import { fileTypeFromBuffer } from "file-type";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  deleteFile,
  readBlobBuffer,
  storageProvider,
  uploadFile,
} from "@/lib/storage";
import { generateUniqueSlug } from "@/lib/slug";
import { ACCEPTED_DOCUMENT_TYPES } from "@/lib/constants";
import { parseKeywords, uploadDocumentSchema } from "@/lib/validators/document";
import { rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { revalidateTag } from "next/cache";

const MAX_SIZE_BYTES =
  (Number(process.env.UPLOAD_MAX_SIZE_MB) || 25) * 1024 * 1024;

const EXTENSION_BY_MIME: Record<string, string> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation":
    "pptx",
};

function sanitizeBaseName(name: string): string {
  const withoutExt = name.replace(/\.[^./]+$/, "");
  const safe = withoutExt.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  return safe || "tai-lieu";
}

function isOwnedBlobPathname(pathname: string, userId: string): boolean {
  if (pathname.includes("..")) return false;
  if (!pathname.startsWith(`documents/${userId}/`)) return false;
  return /^documents\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9._-]+\.(pdf|docx|pptx)$/i.test(
    pathname,
  );
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // Khoá theo user (không theo IP) — chính xác hơn cho endpoint đã yêu
  // cầu đăng nhập: nhiều người dùng sau cùng 1 NAT/IP công ty/trường học
  // không bị ảnh hưởng lẫn nhau.
  const limited = rateLimit(`upload:${session.user.id}`, RATE_LIMITS.upload);
  if (!limited.allowed) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message:
          "Bạn đã đăng quá nhiều tài liệu trong thời gian ngắn, vui lòng thử lại sau.",
        retryAfterSeconds: limited.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSeconds) },
      },
    );
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    if (storageProvider !== "vercel-blob") {
      return NextResponse.json(
        { error: "blob_not_configured" },
        { status: 400 },
      );
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "invalid_json" }, { status: 400 });
    }

    const blobPathname =
      typeof body.blobPathname === "string" ? body.blobPathname.trim() : "";
    const rawFileName =
      typeof body.fileName === "string" ? body.fileName.trim() : "";

    if (!blobPathname || !isOwnedBlobPathname(blobPathname, session.user.id)) {
      return NextResponse.json({ error: "missing_file" }, { status: 400 });
    }

    const existing = await prisma.document.findFirst({
      where: { fileUrl: blobPathname },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json({ error: "duplicate_upload" }, { status: 409 });
    }

    const cleanupUnownedBlob = () =>
      deleteFile(blobPathname).catch((cleanupError) => {
        console.error(
          "[api/documents] dọn file blob không hợp lệ thất bại",
          cleanupError,
        );
      });

    const parsed = uploadDocumentSchema.safeParse({
      title: body.title,
      description: body.description,
      keywords: body.keywords,
      categoryId: body.categoryId,
      grade: body.grade,
      author: body.author,
      sourceType: body.sourceType,
      sourceDetail: body.sourceDetail,
      copyrightConfirmed: body.copyrightConfirmed,
    });

    if (!parsed.success) {
      await cleanupUnownedBlob();
      return NextResponse.json(
        {
          error: "validation_error",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: parsed.data.categoryId },
    });
    if (!category || !category.isPublic) {
      await cleanupUnownedBlob();
      return NextResponse.json(
        {
          error: "validation_error",
          fieldErrors: {
            categoryId: ["Chuyên đề không tồn tại hoặc không còn được sử dụng"],
          },
        },
        { status: 400 },
      );
    }

    let buffer: Buffer;
    try {
      buffer = await readBlobBuffer(blobPathname, MAX_SIZE_BYTES);
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      if (code === "blob_too_large") {
        await cleanupUnownedBlob();
        return NextResponse.json(
          {
            error: "file_too_large",
            maxSizeMb: Number(process.env.UPLOAD_MAX_SIZE_MB) || 25,
          },
          { status: 413 },
        );
      }
      if (code === "blob_not_found") {
        return NextResponse.json({ error: "missing_file" }, { status: 400 });
      }
      console.error("[api/documents] đọc blob thất bại", error);
      return NextResponse.json({ error: "internal_error" }, { status: 500 });
    }

    if (buffer.length === 0) {
      await cleanupUnownedBlob();
      return NextResponse.json({ error: "empty_file" }, { status: 400 });
    }

    const detected = await fileTypeFromBuffer(buffer);
    if (
      !detected ||
      !(ACCEPTED_DOCUMENT_TYPES as readonly string[]).includes(detected.mime)
    ) {
      await cleanupUnownedBlob();
      return NextResponse.json(
        {
          error: "invalid_file_type",
          message: "Chỉ chấp nhận file PDF, DOCX hoặc PPTX.",
        },
        { status: 400 },
      );
    }

    const slug = generateUniqueSlug(parsed.data.title);
    const fileHash = createHash("sha256").update(buffer).digest("hex");
    const fileName =
      rawFileName.slice(0, 255) || blobPathname.split("/").pop() || "tai-lieu";

    try {
      const document = await prisma.document.create({
        data: {
          slug,
          title: parsed.data.title,
          description: parsed.data.description || null,
          keywords: parseKeywords(parsed.data.keywords),
          author: parsed.data.author || null,
          grade: parsed.data.grade || null,
          categoryId: parsed.data.categoryId,
          uploaderId: session.user.id,
          fileUrl: blobPathname,
          fileName,
          fileType: detected.mime,
          fileSize: buffer.length,
          fileHash,
          sourceType: parsed.data.sourceType,
          sourceDetail: parsed.data.sourceDetail || null,
          copyrightConfirmedAt: new Date(),
          status: "PENDING",
        },
        select: { id: true, slug: true, title: true },
      });

      revalidateTag("documents", "max");
      revalidateTag("search", "max");
      return NextResponse.json({ ok: true, document }, { status: 201 });
    } catch (error) {
      await cleanupUnownedBlob();
      console.error("[api/documents]", error);
      return NextResponse.json({ error: "internal_error" }, { status: 500 });
    }
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "invalid_form_data" }, { status: 400 });
  }

  const parsed = uploadDocumentSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    keywords: formData.get("keywords"),
    categoryId: formData.get("categoryId"),
    grade: formData.get("grade"),
    author: formData.get("author"),
    sourceType: formData.get("sourceType"),
    sourceDetail: formData.get("sourceDetail"),
    copyrightConfirmed: formData.get("copyrightConfirmed"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "missing_file" }, { status: 400 });
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "empty_file" }, { status: 400 });
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      {
        error: "file_too_large",
        maxSizeMb: Number(process.env.UPLOAD_MAX_SIZE_MB) || 25,
      },
      { status: 413 },
    );
  }

  const category = await prisma.category.findUnique({
    where: { id: parsed.data.categoryId },
  });
  if (!category || !category.isPublic) {
    return NextResponse.json(
      {
        error: "validation_error",
        fieldErrors: {
          categoryId: ["Chuyên đề không tồn tại hoặc không còn được sử dụng"],
        },
      },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // Kiểm tra loại file THẬT dựa vào nội dung (magic bytes / cấu trúc
  // OOXML bên trong), không tin vào Content-Type hay đuôi file client gửi
  // lên — cả hai đều dễ dàng giả mạo.
  const detected = await fileTypeFromBuffer(buffer);
  if (
    !detected ||
    !(ACCEPTED_DOCUMENT_TYPES as readonly string[]).includes(detected.mime)
  ) {
    return NextResponse.json(
      {
        error: "invalid_file_type",
        message: "Chỉ chấp nhận file PDF, DOCX hoặc PPTX.",
      },
      { status: 400 },
    );
  }

  const slug = generateUniqueSlug(parsed.data.title);
  const storageId = randomBytes(12).toString("hex");
  const extension = EXTENSION_BY_MIME[detected.mime] ?? detected.ext;
  const storageKey = `documents/${storageId}/${sanitizeBaseName(file.name)}.${extension}`;
  const fileHash = createHash("sha256").update(buffer).digest("hex");

  try {
    await uploadFile(storageKey, buffer, detected.mime);

    const document = await prisma.document.create({
      data: {
        slug,
        title: parsed.data.title,
        description: parsed.data.description || null,
        keywords: parseKeywords(parsed.data.keywords),
        author: parsed.data.author || null,
        grade: parsed.data.grade || null,
        categoryId: parsed.data.categoryId,
        uploaderId: session.user.id,
        fileUrl: storageKey,
        fileName: file.name,
        fileType: detected.mime,
        fileSize: buffer.length,
        fileHash,
        sourceType: parsed.data.sourceType,
        sourceDetail: parsed.data.sourceDetail || null,
        copyrightConfirmedAt: new Date(),
        status: "PENDING",
      },
      select: { id: true, slug: true, title: true },
    });

    revalidateTag("documents", "max");
    revalidateTag("search", "max");
    return NextResponse.json({ ok: true, document }, { status: 201 });
  } catch (error) {
    // Nếu file đã upload lên storage nhưng tạo record DB thất bại (vd. mất
    // kết nối DB), xoá file mồ côi đó để không tồn dư vô hạn trên R2/dĩa.
    await deleteFile(storageKey).catch((cleanupError) => {
      console.error("[api/documents] dọn file mồ côi thất bại", cleanupError);
    });
    console.error("[api/documents]", error);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
