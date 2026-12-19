import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import {
  rankRecommendedDocuments,
  type RecommendationSource,
} from "@/lib/recommendation-policy";

export async function getRecommendedDocuments(
  current: RecommendationSource,
  preferredCategoryIds: string[] = [],
  excludedDocumentIds: string[] = [],
) {
  const excludedIds = [...new Set([current.id, ...excludedDocumentIds])];
  const matches: Prisma.DocumentWhereInput[] = [
    { categoryId: current.categoryId },
  ];
  if (current.grade) matches.push({ grade: current.grade });
  if (current.keywords.length) {
    matches.push({ keywords: { hasSome: current.keywords } });
  }
  if (preferredCategoryIds.length) {
    matches.push({ categoryId: { in: preferredCategoryIds } });
  }

  const include = {
    category: { select: { name: true, slug: true } },
    uploader: { select: { displayName: true } },
  } as const;
  const matchingDocuments = await prisma.document.findMany({
    where: {
      status: "APPROVED",
      isPublic: true,
      category: { isPublic: true },
      id: { notIn: excludedIds },
      OR: matches,
    },
    take: 24,
    orderBy: [{ downloadCount: "desc" }, { createdAt: "desc" }],
    include,
  });

  const fallbackCount = Math.max(0, 4 - matchingDocuments.length);
  const popularDocuments =
    fallbackCount > 0
      ? await prisma.document.findMany({
          where: {
            status: "APPROVED",
            isPublic: true,
            category: { isPublic: true },
            downloadCount: { gt: 0 },
            id: {
              notIn: [
                ...excludedIds,
                ...matchingDocuments.map((document) => document.id),
              ],
            },
          },
          take: fallbackCount,
          orderBy: [{ downloadCount: "desc" }, { createdAt: "desc" }],
          include,
        })
      : [];

  return rankRecommendedDocuments(
    current,
    [...matchingDocuments, ...popularDocuments],
    preferredCategoryIds,
  );
}
