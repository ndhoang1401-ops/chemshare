import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { CATEGORIES } from "../src/lib/constants";
import { hashPassword } from "../src/lib/password";
import { prisma } from "../src/lib/prisma";
import { deleteFile, uploadFile } from "../src/lib/storage";
import type { E2eFixtures } from "./fixtures";

function getEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required for Playwright setup.`);
  return value;
}

function buildPdf() {
  const stream = "BT /F1 18 Tf 32 80 Td (Chemshare E2E PDF) Tj ET\n";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 144] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}endstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf);
}

async function removeRunData(runId: string) {
  const prefix = `e2e-${runId}-`;
  const users = await prisma.user.findMany({
    where: { email: { startsWith: prefix } },
    select: { id: true },
  });
  const userIds = users.map((user) => user.id);
  const documents = await prisma.document.findMany({
    where: { slug: `e2e-pdf-${runId}` },
    select: { id: true, fileUrl: true },
  });
  const documentIds = documents.map((document) => document.id);

  await prisma.activityLog.deleteMany({
    where: {
      OR: [
        ...(userIds.length ? [{ userId: { in: userIds } }] : []),
        ...(documentIds.length ? [{ targetId: { in: documentIds } }] : []),
      ],
    },
  });
  await prisma.supportTicket.deleteMany({
    where: { contactEmail: `e2e-${runId}-contact@example.test` },
  });
  if (documentIds.length) {
    await prisma.document.deleteMany({ where: { id: { in: documentIds } } });
  }
  for (const document of documents) {
    await deleteFile(document.fileUrl);
  }
  await deleteFile(`documents/e2e-${runId}/preview.pdf`);
  if (userIds.length) {
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  }
}

export default async function globalSetup() {
  const runId = getEnv("E2E_RUN_ID");
  const fixtureFile = getEnv("E2E_FIXTURE_FILE");
  let databaseReady = false;

  try {
    await prisma.$queryRaw`SELECT 1`;
    await prisma.supportTicket.count();
    databaseReady = true;
    await removeRunData(runId);

    const passwordHash = await hashPassword(getEnv("E2E_PASSWORD"));
    const mailboxPasswordHash = await hashPassword(
      getEnv("E2E_MAILBOX_PASSWORD"),
    );
    const categoryDefinition = CATEGORIES[0];
    const category = await prisma.category.upsert({
      where: { slug: categoryDefinition.slug },
      update: {},
      create: categoryDefinition,
      select: { id: true },
    });
    const userData = (
      email: string,
      displayName: string,
      role: "USER" | "ADMIN" | "MODERATOR",
    ) => ({
      email,
      displayName,
      role,
      passwordHash,
      emailVerifiedAt: new Date(),
      ...(role === "USER" && email.endsWith("-user@example.test")
        ? {
            internalMailbox: {
              create: { passwordHash: mailboxPasswordHash },
            },
          }
        : {}),
    });

    const [admin, moderator, user, otherUser] = await Promise.all([
      prisma.user.create({
        data: userData(getEnv("E2E_ADMIN_EMAIL"), "E2E Administrator", "ADMIN"),
        select: { id: true },
      }),
      prisma.user.create({
        data: userData(
          getEnv("E2E_MODERATOR_EMAIL"),
          "E2E Moderator",
          "MODERATOR",
        ),
        select: { id: true },
      }),
      prisma.user.create({
        data: userData(getEnv("E2E_USER_EMAIL"), "E2E Member", "USER"),
        select: { id: true },
      }),
      prisma.user.create({
        data: userData(getEnv("E2E_OTHER_EMAIL"), "E2E Recipient", "USER"),
        select: { id: true },
      }),
    ]);

    const pdfTitle = `E2E PDF ${runId}`;
    const pdfSlug = `e2e-pdf-${runId}`;
    const fileUrl = `documents/e2e-${runId}/preview.pdf`;
    const pdf = buildPdf();
    await uploadFile(fileUrl, pdf, "application/pdf");
    const document = await prisma.document.create({
      data: {
        slug: pdfSlug,
        title: pdfTitle,
        description: "Test-only PDF fixture.",
        categoryId: category.id,
        uploaderId: user.id,
        fileUrl,
        fileName: "e2e-preview.pdf",
        fileType: "application/pdf",
        fileSize: pdf.byteLength,
        status: "APPROVED",
      },
      select: { id: true },
    });

    const fixtureData: E2eFixtures = {
      adminId: admin.id,
      moderatorId: moderator.id,
      userId: user.id,
      otherUserId: otherUser.id,
      pdfId: document.id,
      pdfSlug,
      pdfTitle,
    };
    await mkdir(dirname(fixtureFile), { recursive: true });
    await writeFile(fixtureFile, JSON.stringify(fixtureData), {
      encoding: "utf8",
      mode: 0o600,
    });
  } catch (error) {
    if (databaseReady) await removeRunData(runId);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}
