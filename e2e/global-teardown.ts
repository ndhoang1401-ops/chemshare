import { unlink } from "node:fs/promises";
import { prisma } from "../src/lib/prisma";
import { deleteFile } from "../src/lib/storage";

async function cleanupRun(runId: string) {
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

export default async function globalTeardown() {
  const runId = process.env.E2E_RUN_ID;
  const fixtureFile = process.env.E2E_FIXTURE_FILE;
  if (!runId || !fixtureFile) return;

  try {
    await cleanupRun(runId);
  } finally {
    await prisma.$disconnect();
    await unlink(fixtureFile).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
    });
  }
}
